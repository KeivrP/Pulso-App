import os
import re

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    original_content = content
    has_changes = False

    # Check if we need to add imports
    if 'StyleSheet.create' in content or '<Ionicons' in content or 'fontSize:' in content or 'width:' in content:
        # We will parse out specific things
        
        # 1. Icon sizes. <Ionicons ... size={24} --> size={wp(6)}
        def repl_icon_size(m):
            num = float(m.group(1))
            return f"size={{wp({num/4:g})}}"
        
        content, n = re.subn(r'size={(\d+(?:\.\d+)?)}', repl_icon_size, content)
        if n > 0: has_changes = True

        # 2. Stylesheet values
        # We want to match width: 24, height: 24, fontSize: 10, borderRadius: 12
        def repl_style_number(m):
            prop = m.group(1)
            num = float(m.group(2))
            
            if prop == 'fontSize':
                return f"{prop}: RFValue({num:g})"
            elif prop in ['width', 'height', 'borderRadius']:
                # For height, let's use hp, but if it's a small value like icon height, wp is often better to keep it square if it matches width.
                # Simplification: we'll use hp for height, wp for width/borderRadius
                if prop == 'height':
                    # 100hp ~ 800px -> hp(num/8)
                    # wait, home.tsx used wp(11) for width and height. Let's use wp for both if it's UI elements like buttons, but hp for large containers.
                    # Since it's hard to differentiate, let's just use wp for small things (< 100) and hp for large things
                    if num > 100:
                        return f"{prop}: hp({num/8:g})"
                    else:
                        # use wp to keep square ratios
                        return f"{prop}: wp({num/4:g})"
                elif prop == 'width':
                    return f"{prop}: wp({num/4:g})"
                elif prop == 'borderRadius':
                    return f"{prop}: wp({num/4:g})"
            return m.group(0)

        content, k = re.subn(r'(width|height|borderRadius|fontSize):\s*(\d+(?:\.\d+)?)', repl_style_number, content)
        if k > 0: has_changes = True

        # paddingBottom
        content, p = re.subn(r'paddingBottom:\s*(\d+)', lambda m: f"paddingBottom: hp({float(m.group(1))/8:g})", content)
        if p > 0: has_changes = True

    if has_changes:
        # Add imports if missing
        imports = ""
        needs_wp_hp = 'wp(' in content or 'hp(' in content
        needs_rfvalue = 'RFValue(' in content

        if needs_wp_hp and 'react-native-responsive-screen' not in content:
            imports += "import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';\n"
        
        if needs_rfvalue and 'react-native-responsive-fontsize' not in content:
            imports += "import { RFValue } from 'react-native-responsive-fontsize';\n"
            
        if imports:
            # find last import
            last_import_idx = content.rfind("import ")
            if last_import_idx != -1:
                end_of_line = content.find("\n", last_import_idx)
                content = content[:end_of_line+1] + imports + content[end_of_line+1:]
            else:
                content = imports + content

        with open(filepath, 'w') as f:
            f.write(content)
        print(f"Updated: {filepath}")

def main():
    base_dir = '/Users/keiv/Documents/Pulso-App/frontend'
    for root, dirs, files in os.walk(base_dir):
        if 'node_modules' in root or '.expo' in root:
            continue
        for file in files:
            if file.endswith('.tsx') or file.endswith('.ts'):
                if 'theme.ts' in file or 'mockData.ts' in file:
                    continue
                process_file(os.path.join(root, file))

if __name__ == "__main__":
    main()
