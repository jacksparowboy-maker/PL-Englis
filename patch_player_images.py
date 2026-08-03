import urllib.request
import urllib.parse
import json
import os
import ssl
import time

def get_wiki_image_and_desc(title):
    if not title:
        return "", ""
    encoded_title = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded_title}&prop=description|pageimages&format=json&pithumbsize=200&redirects=1"
    try:
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'EPLDashboardAppProject/1.0 (contact_pl@example.com)'}
        )
        context = ssl._create_unverified_context()
        with urllib.request.urlopen(req, context=context) as response:
            data = json.loads(response.read().decode())
            pages = data.get("query", {}).get("pages", {})
            for page_id, page_data in pages.items():
                desc = page_data.get("description", "")
                img = page_data.get("thumbnail", {}).get("source", "")
                return img, desc
    except Exception as e:
        pass
    return "", ""

def verify_footballer(desc, title):
    if not desc:
        return False
    desc_lower = desc.lower()
    title_lower = title.lower()
    
    # Keywords indicating a football-related entity
    keywords = [
        "footballer", "football", "soccer", "goalkeeper", 
        "midfielder", "defender", "striker", "winger", "player", "athlete"
    ]
    
    # Check if any keyword matches
    is_related = any(k in desc_lower for k in keywords)
    
    # Also verify it's not a generic word/entity page (e.g. church, bibical painting, generic job)
    blacklisted = ["church", "painting", "town", "civil servant", "politician", "rugby"]
    is_blacklisted = any(b in desc_lower for b in blacklisted)
    
    return is_related and not is_blacklisted

def patch_images():
    workspace_dir = "/Users/imnotsuperstar/Desktop/PL Englis"
    data_file = os.path.join(workspace_dir, "data.js")
    
    if not os.path.exists(data_file):
        print(f"Error: {data_file} not found.")
        return
        
    print("Loading data.js...")
    with open(data_file, "r", encoding="utf-8") as f:
        content = f.read()
        json_str = content.replace("// English Premier League 2026/2027 Season Data\n", "")
        json_str = json_str.replace("// Generated automatically from official FPL API and Wikipedia\n", "")
        json_str = json_str.strip().replace("const PL_DATA = ", "")
        if json_str.endswith(";"):
            json_str = json_str[:-1]
        data = json.loads(json_str)

    # Targeted teams: Coventry (7), Hull (11), Ipswich (12)
    target_team_ids = {7, 11, 12}
    
    players_to_patch = [p for p in data["players"] if p["team_id"] in target_team_ids]
    print(f"Checking and patching images for {len(players_to_patch)} players.")

    patched_count = 0
    removed_count = 0
    
    for idx, player in enumerate(players_to_patch):
        first_name = player["first_name"]
        second_name = player["second_name"]
        web_name = player["web_name"]
        
        # Clean current photo url if it contains wikimedia commons but might be wrong
        current_img = player.get("photo_url", "")
        
        # List of queries to try, prioritizing more specific searches first
        queries = [
            f"{first_name} {second_name} (footballer)",
            f"{first_name} {second_name} (soccer)",
            f"{first_name} {second_name}",
            web_name
        ]
        
        img_url = ""
        found_valid = False
        
        for query in queries:
            time.sleep(0.3)  # Rate limiting delay
            img, desc = get_wiki_image_and_desc(query)
            if img:
                if verify_footballer(desc, query):
                    img_url = img
                    found_valid = True
                    # print(f"  Query '{query}' matches description: '{desc}'")
                    break
                else:
                    # print(f"  Query '{query}' rejected due to description: '{desc}'")
                    pass
                    
        # If we couldn't find a valid footballer image, revert to standard FPL photo url
        if found_valid:
            player["photo_url"] = img_url
            patched_count += 1
            print(f"[{idx+1}/{len(players_to_patch)}] SUCCESS: Patched {first_name} {second_name} -> {img_url}")
        else:
            # Revert to standard FPL CDN photo link
            default_fpl_img = f"https://resources.premierleague.com/premierleague/photos/players/110x140/p{player['code']}.png"
            if player["photo_url"] != default_fpl_img:
                player["photo_url"] = default_fpl_img
                removed_count += 1
                print(f"[{idx+1}/{len(players_to_patch)}] REVERTED: Removed invalid image for {first_name} {second_name}")
            else:
                print(f"[{idx+1}/{len(players_to_patch)}] STANDARD: Kept default FPL image for {first_name} {second_name}")

    print(f"Finished patching! Patched: {patched_count}, Reverted: {removed_count}")

    # Save data back to data.js
    with open(data_file, "w", encoding="utf-8") as f:
        f.write("// English Premier League 2026/2027 Season Data\n")
        f.write("// Generated automatically from official FPL API and Wikipedia\n")
        f.write("const PL_DATA = ")
        f.write(json.dumps(data, ensure_ascii=False, indent=2))
        f.write(";\n")
    print("Successfully saved cleaned data.js!")

if __name__ == "__main__":
    patch_images()
