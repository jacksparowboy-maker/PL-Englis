import urllib.request
import urllib.parse
import urllib.error
import json
import os
import ssl
import time

def get_wiki_image(title):
    if not title or title == "N/A":
        return ""
    
    encoded_title = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded_title}&prop=pageimages&format=json&pithumbsize=600&redirects=1"
    
    # Robust retry mechanism for rate limits (429)
    for attempt in range(3):
        # Base delay between calls
        time.sleep(1.0 + attempt * 1.0)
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
                    if "thumbnail" in page_data:
                        return page_data["thumbnail"]["source"]
                # If page is resolved but has no thumbnail
                return ""
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504):
                wait_time = 4 + attempt * 3
                print(f"HTTP Error {e.code} for {title}. Retrying in {wait_time}s... (Attempt {attempt+1}/3)")
                time.sleep(wait_time)
            else:
                print(f"HTTP Error for {title}: {e}")
                break
        except Exception as e:
            print(f"Error fetching image for {title}: {e}")
            break
    return ""

def fetch_data():
    url = "https://fantasy.premierleague.com/api/bootstrap-static/"
    print(f"Fetching FPL data from {url}...")
    try:
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'EPLDashboardAppProject/1.0 (contact_pl@example.com)'}
        )
        context = ssl._create_unverified_context()
        with urllib.request.urlopen(req, context=context) as response:
            fpl_data = json.loads(response.read().decode())
    except Exception as e:
        print(f"Error fetching FPL API: {e}")
        return

    print("Successfully fetched FPL data!")
    
    # Metadata dictionary for the 20 clubs
    club_metadata = {
        "Arsenal": {
            "thai_name": "อาร์เซนอล",
            "nickname": "The Gunners (ปืนใหญ่)",
            "stadium": "Emirates Stadium",
            "capacity": 60704,
            "manager": "Mikel Arteta",
            "founded": 1886,
            "primary_color": "#EF0107",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Emirates Stadium",
            "wiki_manager": "Mikel Arteta"
        },
        "Aston Villa": {
            "thai_name": "แอสตัน วิลลา",
            "nickname": "The Villans (สิงห์ผงาด)",
            "stadium": "Villa Park",
            "capacity": 42640,
            "manager": "Unai Emery",
            "founded": 1874,
            "primary_color": "#95BFE5",
            "secondary_color": "#670E36",
            "wiki_stadium": "Villa Park",
            "wiki_manager": "Unai Emery"
        },
        "Bournemouth": {
            "thai_name": "บอร์นมัธ",
            "nickname": "The Cherries (เดอะ เชอร์รีส์)",
            "stadium": "Vitality Stadium",
            "capacity": 11364,
            "manager": "Marco Rose",
            "founded": 1899,
            "primary_color": "#B50E12",
            "secondary_color": "#000000",
            "wiki_stadium": "Dean Court",
            "wiki_manager": "Marco Rose"
        },
        "Brentford": {
            "thai_name": "เบรนท์ฟอร์ด",
            "nickname": "The Bees (ผึ้งพิฆาต)",
            "stadium": "Gtech Community Stadium",
            "capacity": 17250,
            "manager": "Thomas Frank",
            "founded": 1889,
            "primary_color": "#E30613",
            "secondary_color": "#FBD016",
            "wiki_stadium": "Gtech Community Stadium",
            "wiki_manager": "Thomas Frank"
        },
        "Brighton": {
            "thai_name": "ไบรท์ตัน แอนด์ โฮฟ อัลเบียน",
            "nickname": "The Seagulls (นกนางนวล)",
            "stadium": "The Amex",
            "capacity": 31876,
            "manager": "Fabian Hürzeler",
            "founded": 1901,
            "primary_color": "#0057B8",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Falmer Stadium",
            "wiki_manager": "Fabian Hürzeler"
        },
        "Chelsea": {
            "thai_name": "เชลซี",
            "nickname": "The Blues (สิงโตน้ำเงินคราม)",
            "stadium": "Stamford Bridge",
            "capacity": 40341,
            "manager": "Xabi Alonso",
            "founded": 1905,
            "primary_color": "#034694",
            "secondary_color": "#EE242C",
            "wiki_stadium": "Stamford Bridge (stadium)",
            "wiki_manager": "Xabi Alonso"
        },
        "Coventry City": {
            "thai_name": "โคเวนทรี ซิตี้",
            "nickname": "The Sky Blues (ช้างกระทืบโรง)",
            "stadium": "Coventry Building Society Arena",
            "capacity": 32609,
            "manager": "Frank Lampard",
            "founded": 1883,
            "primary_color": "#87CEEB",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Coventry Building Society Arena",
            "wiki_manager": "Frank Lampard"
        },
        "Crystal Palace": {
            "thai_name": "คริสตัล พาเลซ",
            "nickname": "The Eagles (ปราสาทเรือนแก้ว)",
            "stadium": "Selhurst Park",
            "capacity": 25486,
            "manager": "Pierre Sage",
            "founded": 1905,
            "primary_color": "#1B458F",
            "secondary_color": "#C4122E",
            "wiki_stadium": "Selhurst Park",
            "wiki_manager": "Pierre Sage"
        },
        "Everton": {
            "thai_name": "เอฟเวอร์ตัน",
            "nickname": "The Toffees (ทอฟฟี่สีน้ำเงิน)",
            "stadium": "Hill Dickinson Stadium",
            "capacity": 52888,
            "manager": "David Moyes",
            "founded": 1878,
            "primary_color": "#003399",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Everton Stadium",
            "wiki_manager": "David Moyes"
        },
        "Fulham": {
            "thai_name": "ฟูแล่ม",
            "nickname": "The Cottagers (เจ้าสัวน้อย)",
            "stadium": "Craven Cottage",
            "capacity": 29600,
            "manager": "Alvaro Arbeloa",
            "founded": 1879,
            "primary_color": "#000000",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Craven Cottage",
            "wiki_manager": "Alvaro Arbeloa"
        },
        "Hull City": {
            "thai_name": "ฮัลล์ ซิตี้",
            "nickname": "The Tigers (เดอะ ไทเกอร์ส)",
            "stadium": "MKM Stadium",
            "capacity": 25400,
            "manager": "Sergej Jakirović",
            "founded": 1904,
            "primary_color": "#F18A01",
            "secondary_color": "#000000",
            "wiki_stadium": "MKM Stadium",
            "wiki_manager": "Sergej Jakirović"
        },
        "Ipswich Town": {
            "thai_name": "อิปสวิช ทาวน์",
            "nickname": "The Tractor Boys (ม้าขาว)",
            "stadium": "Portman Road",
            "capacity": 29673,
            "manager": "Gary O'Neil",
            "founded": 1878,
            "primary_color": "#0000FF",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Portman Road",
            "wiki_manager": "Gary O'Neil"
        },
        "Leeds": {
            "thai_name": "ลีดส์ ยูไนเต็ด",
            "nickname": "The Whites (ยูงทอง)",
            "stadium": "Elland Road",
            "capacity": 37890,
            "manager": "Daniel Farke",
            "founded": 1919,
            "primary_color": "#0d62a3",
            "secondary_color": "#FFCD00",
            "wiki_stadium": "Elland Road",
            "wiki_manager": "Daniel Farke"
        },
        "Liverpool": {
            "thai_name": "ลิเวอร์พูล",
            "nickname": "The Reds (หงส์แดง)",
            "stadium": "Anfield",
            "capacity": 61276,
            "manager": "Andoni Iraola",
            "founded": 1892,
            "primary_color": "#C8102E",
            "secondary_color": "#F6EB61",
            "wiki_stadium": "Anfield",
            "wiki_manager": "Andoni Iraola"
        },
        "Man City": {
            "thai_name": "แมนเชสเตอร์ ซิตี้",
            "nickname": "The Citizens (เรือใบสีฟ้า)",
            "stadium": "Etihad Stadium",
            "capacity": 53400,
            "manager": "Enzo Maresca",
            "founded": 1880,
            "primary_color": "#6CABDD",
            "secondary_color": "#241F20",
            "wiki_stadium": "City of Manchester Stadium",
            "wiki_manager": "Enzo Maresca"
        },
        "Man Utd": {
            "thai_name": "แมนเชสเตอร์ ยูไนเต็ด",
            "nickname": "The Red Devils (ปีศาจแดง)",
            "stadium": "Old Trafford",
            "capacity": 74310,
            "manager": "Michael Carrick",
            "founded": 1878,
            "primary_color": "#DA291C",
            "secondary_color": "#FFE500",
            "wiki_stadium": "Old Trafford",
            "wiki_manager": "Michael Carrick"
        },
        "Newcastle": {
            "thai_name": "นิวคาสเซิล ยูไนเต็ด",
            "nickname": "The Magpies (สาลิกาดง)",
            "stadium": "St. James' Park",
            "capacity": 52305,
            "manager": "Matthias Jaissle",
            "founded": 1892,
            "primary_color": "#241F20",
            "secondary_color": "#41B6E6",
            "wiki_stadium": "St James' Park",
            "wiki_manager": "Matthias Jaissle"
        },
        "Nott'm Forest": {
            "thai_name": "น็อตติงแฮม ฟอเรสต์",
            "nickname": "The Garibaldi (เจ้าป่า)",
            "stadium": "City Ground",
            "capacity": 30445,
            "manager": "Oliver Glasner",
            "founded": 1865,
            "primary_color": "#DD0000",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "City Ground",
            "wiki_manager": "Oliver Glasner"
        },
        "Spurs": {
            "thai_name": "ท็อตแนม ฮ็อตสเปอร์",
            "nickname": "The Lilywhites (ไก่เดือยทอง)",
            "stadium": "Tottenham Hotspur Stadium",
            "capacity": 62850,
            "manager": "Roberto De Zerbi",
            "founded": 1882,
            "primary_color": "#132257",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Tottenham Hotspur Stadium",
            "wiki_manager": "Roberto De Zerbi"
        },
        "Sunderland": {
            "thai_name": "ซันเดอร์แลนด์",
            "nickname": "The Black Cats (แมวดำ)",
            "stadium": "Stadium of Light",
            "capacity": 49000,
            "manager": "Régis Le Bris",
            "founded": 1879,
            "primary_color": "#FF0000",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Stadium of Light",
            "wiki_manager": "Régis Le Bris"
        }
    }

    teams = []
    team_id_map = {}
    
    # Process teams
    for fpl_team in fpl_data['teams']:
        name = fpl_team['name']
        code = fpl_team['code']
        fpl_id = fpl_team['id']
        
        # Get metadata
        meta = club_metadata.get(name, {
            "thai_name": name,
            "nickname": "N/A",
            "stadium": "N/A",
            "capacity": 0,
            "manager": "N/A",
            "founded": 0,
            "primary_color": "#000000",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "N/A",
            "wiki_manager": "N/A"
        })
        
        # Fetch manager and stadium images from Wikipedia API
        print(f"Fetching images for {name} ({meta['manager']} & {meta['stadium']})...")
        manager_img = get_wiki_image(meta["wiki_manager"])
        stadium_img = get_wiki_image(meta["wiki_stadium"])
        
        team_data = {
            "id": fpl_id,
            "code": code,
            "name": name,
            "short_name": fpl_team['short_name'],
            "thai_name": meta["thai_name"],
            "nickname": meta["nickname"],
            "stadium": meta["stadium"],
            "capacity": meta["capacity"],
            "manager": meta["manager"],
            "founded": meta["founded"],
            "primary_color": meta["primary_color"],
            "secondary_color": meta["secondary_color"],
            "badge_url": f"https://resources.premierleague.com/premierleague/badges/t{code}.svg",
            "manager_image_url": manager_img,
            "stadium_image_url": stadium_img
        }
        teams.append(team_data)
        team_id_map[fpl_id] = team_data["thai_name"]

    print(f"Processed {len(teams)} teams.")

    # Position map
    pos_map = {
        1: "ผู้รักษาประตู",
        2: "กองหลัง",
        3: "กองกลาง",
        4: "กองหน้า"
    }
    pos_short_map = {
        1: "GKP",
        2: "DEF",
        3: "MID",
        4: "FWD"
    }

    # Process players
    players = []
    for element in fpl_data['elements']:
        team_id = element['team']
        pos_id = element['element_type']
        price = element['now_cost'] / 10.0
        photo_url = f"https://resources.premierleague.com/premierleague/photos/players/110x140/p{element['code']}.png"
        
        player_data = {
            "id": element['id'],
            "code": element['code'],
            "first_name": element['first_name'],
            "second_name": element['second_name'],
            "web_name": element['web_name'],
            "team_id": team_id,
            "position_id": pos_id,
            "position_name": pos_map.get(pos_id, "N/A"),
            "position_short": pos_short_map.get(pos_id, "N/A"),
            "price": f"£{price}m",
            "price_raw": price,
            "selected_percent": element['selected_by_percent'],
            "photo_url": photo_url,
            "goals": element.get('goals_scored', 0),
            "assists": element.get('assists', 0),
            "clean_sheets": element.get('clean_sheets', 0),
            "points": element.get('total_points', 0),
            "form": element.get('form', "0.0")
        }
        players.append(player_data)

    print(f"Processed {len(players)} players.")

    output_data = {
        "teams": teams,
        "players": players
    }
    
    workspace_dir = "/Users/imnotsuperstar/Desktop/PL Englis"
    out_file = os.path.join(workspace_dir, "data.js")
    
    with open(out_file, "w", encoding="utf-8") as f:
        f.write("// English Premier League 2026/2027 Season Data\n")
        f.write("// Generated automatically from official FPL API and Wikipedia\n")
        f.write("const PL_DATA = ")
        f.write(json.dumps(output_data, ensure_ascii=False, indent=2))
        f.write(";\n")
        
    print(f"Data successfully saved to {out_file}")

if __name__ == "__main__":
    fetch_data()
