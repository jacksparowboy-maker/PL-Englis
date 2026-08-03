import urllib.request
import urllib.parse
import json
import os
import ssl
import time
import re
import concurrent.futures

def get_wiki_image_and_desc(title):
    if not title:
        return "", ""
    encoded_title = urllib.parse.quote(title)
    url = f"https://en.wikipedia.org/w/api.php?action=query&titles={encoded_title}&prop=description|pageimages&format=json&pithumbsize=400&redirects=1"
    try:
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'LaLigaDashboardApp/1.0 (contact_pl@example.com)'}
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
    
    keywords = [
        "footballer", "football", "soccer", "goalkeeper", 
        "midfielder", "defender", "striker", "winger", "player", "athlete"
    ]
    is_related = any(k in desc_lower for k in keywords)
    
    blacklisted = ["church", "painting", "town", "civil servant", "politician", "rugby"]
    is_blacklisted = any(b in desc_lower for b in blacklisted)
    
    return is_related and not is_blacklisted

def fetch_la_liga_data():
    print("Initializing La Liga 2026/27 hyper-fast concurrent data ingestion...")
    
    badge_mapping = {
        "Real Madrid CF": "https://assets.football-logos.cc/logos/spain/1500x1500/real-madrid.e34f5ba5.png",
        "FC Barcelona": "https://assets.football-logos.cc/logos/spain/1500x1500/barcelona.8e8b43a3.png",
        "Atlético Madrid": "https://assets.football-logos.cc/logos/spain/1500x1500/atletico-madrid.1acb70ea.png",
        "Athletic Bilbao": "https://assets.football-logos.cc/logos/spain/1500x1500/athletic-club.ec38af57.png",
        "Real Sociedad": "https://assets.football-logos.cc/logos/spain/1500x1500/real-sociedad.7d3dbc7c.png",
        "Real Betis": "https://assets.football-logos.cc/logos/spain/1500x1500/real-betis.18a05d13.png",
        "Sevilla FC": "https://assets.football-logos.cc/logos/spain/1500x1500/sevilla.f1a10bfd.png",
        "Valencia CF": "https://assets.football-logos.cc/logos/spain/1500x1500/valencia.410c19ea.png",
        "Villarreal CF": "https://assets.football-logos.cc/logos/spain/1500x1500/villarreal.6ced8346.png",
        "RCD Espanyol": "https://assets.football-logos.cc/logos/spain/1500x1500/espanyol.f31c1354.png",
        "RC Celta de Vigo": "https://assets.football-logos.cc/logos/spain/1500x1500/celta.06769d38.png",
        "Deportivo Alavés": "https://assets.football-logos.cc/logos/spain/1500x1500/deportivo.b5f18973.png",
        "Getafe CF": "https://assets.football-logos.cc/logos/spain/1500x1500/getafe.5aed3f74.png",
        "Rayo Vallecano": "https://assets.football-logos.cc/logos/spain/1500x1500/rayo-vallecano.4699fa09.png",
        "CA Osasuna": "https://assets.football-logos.cc/logos/spain/1500x1500/osasuna.7f404bef.png",
        "Elche CF": "https://assets.football-logos.cc/logos/spain/1500x1500/elche.d494b9b9.png",
        "Levante UD": "https://assets.football-logos.cc/logos/spain/1500x1500/levante.55058f42.png",
        "Racing de Santander": "https://assets.football-logos.cc/logos/spain/1500x1500/racing.0672ac12.png",
        "Deportivo de A Coruña": "https://assets.football-logos.cc/logos/spain/1500x1500/deportivo-la-coruna.d58fcfc1.png",
        "Málaga CF": "https://assets.football-logos.cc/logos/spain/1500x1500/malaga.97c04d99.png"
    }

    club_metadata = {
        "Real Madrid CF": {
            "thai_name": "เรอัล มาดริด",
            "nickname": "Los Blancos (ราชันชุดขาว)",
            "stadium": "Santiago Bernabéu",
            "capacity": 81044,
            "manager": "José Mourinho",
            "founded": 1902,
            "primary_color": "#FEBE10",
            "secondary_color": "#113A7A",
            "wiki_stadium": "Santiago Bernabéu Stadium",
            "wiki_manager": "José Mourinho"
        },
        "FC Barcelona": {
            "thai_name": "บาร์เซโลนา",
            "nickname": "La Blaugrana (เจ้าบุญทุ่ม)",
            "stadium": "Spotify Camp Nou",
            "capacity": 105000,
            "manager": "Hansi Flick",
            "founded": 1899,
            "primary_color": "#004D98",
            "secondary_color": "#A50044",
            "wiki_stadium": "Camp Nou",
            "wiki_manager": "Hansi Flick"
        },
        "Atlético Madrid": {
            "thai_name": "อัตเลติโก มาดริด",
            "nickname": "Los Colchoneros (ตราหมี)",
            "stadium": "Riyadh Air Metropolitano",
            "capacity": 68456,
            "manager": "Diego Simeone",
            "founded": 1903,
            "primary_color": "#CB3524",
            "secondary_color": "#192C5B",
            "wiki_stadium": "Metropolitano Stadium",
            "wiki_manager": "Diego Simeone"
        },
        "Athletic Bilbao": {
            "thai_name": "อัตเลติก บิลบาโอ",
            "nickname": "Los Leones (สิงโตแห่งบาสก์)",
            "stadium": "San Mamés",
            "capacity": 53331,
            "manager": "Edin Terzić",
            "founded": 1898,
            "primary_color": "#EE2526",
            "secondary_color": "#000000",
            "wiki_stadium": "San Mamés Stadium (2013)",
            "wiki_manager": "Edin Terzić"
        },
        "Real Sociedad": {
            "thai_name": "เรอัล โซเซียดาด",
            "nickname": "Txuri-Urdin (ขาว-ฟ้า)",
            "stadium": "Reale Arena",
            "capacity": 39500,
            "manager": "Pellegrino Matarazzo",
            "founded": 1909,
            "primary_color": "#005CA4",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Anoeta Stadium",
            "wiki_manager": "Pellegrino Matarazzo"
        },
        "Real Betis": {
            "thai_name": "เรอัล เบติส",
            "nickname": "Los Verdiblancos (เขียว-ขาว)",
            "stadium": "Benito Villamarín",
            "capacity": 60721,
            "manager": "Manuel Pellegrini",
            "founded": 1907,
            "primary_color": "#00B15A",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Estadio Benito Villamarín",
            "wiki_manager": "Manuel Pellegrini"
        },
        "Sevilla FC": {
            "thai_name": "เซบียา",
            "nickname": "Los Nervionenses (เซบียิสตาส)",
            "stadium": "Ramón Sánchez-Pizjuán",
            "capacity": 43883,
            "manager": "Luis García Plaza",
            "founded": 1890,
            "primary_color": "#D71920",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Ramón Sánchez Pizjuán Stadium",
            "wiki_manager": "Luis García Plaza"
        },
        "Valencia CF": {
            "thai_name": "บาเลนเซีย",
            "nickname": "Los Che (ไอ้ค้างคาว)",
            "stadium": "Mestalla",
            "capacity": 49430,
            "manager": "Carlos Corberán",
            "founded": 1919,
            "primary_color": "#FF7900",
            "secondary_color": "#000000",
            "wiki_stadium": "Mestalla Stadium",
            "wiki_manager": "Carlos Corberán"
        },
        "Villarreal CF": {
            "thai_name": "บียาร์เรอัล",
            "nickname": "El Submarino Amarillo (เรือดำน้ำสีเหลือง)",
            "stadium": "Estadio de la Cerámica",
            "capacity": 23500,
            "manager": "Íñigo Pérez",
            "founded": 1923,
            "primary_color": "#FFD000",
            "secondary_color": "#005187",
            "wiki_stadium": "Estadio de la Cerámica",
            "wiki_manager": "Íñigo Pérez"
        },
        "RCD Espanyol": {
            "thai_name": "เอสปันญอล",
            "nickname": "Periquitos (นกแก้ว)",
            "stadium": "RCDE Stadium",
            "capacity": 40000,
            "manager": "Manolo González",
            "founded": 1900,
            "primary_color": "#0087CD",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "RCDE Stadium",
            "wiki_manager": "Manolo González"
        },
        "RC Celta de Vigo": {
            "thai_name": "เซลตา บีโก",
            "nickname": "Os Celestes (เดอะ เซเลสเต้)",
            "stadium": "Abanca-Balaídos",
            "capacity": 29000,
            "manager": "Claudio Giráldez",
            "founded": 1923,
            "primary_color": "#8AC4EB",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Estadio Balaídos",
            "wiki_manager": "Claudio Giráldez"
        },
        "Deportivo Alavés": {
            "thai_name": "เดปอร์ติโบ อาลาเบส",
            "nickname": "El Glorioso (ผู้รุ่งโรจน์)",
            "stadium": "Mendizorrotza",
            "capacity": 19840,
            "manager": "Quique Sánchez Flores",
            "founded": 1921,
            "primary_color": "#005CA5",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Mendizorrotza Stadium",
            "wiki_manager": "Quique Sánchez Flores"
        },
        "Getafe CF": {
            "thai_name": "เฆตาเฟ",
            "nickname": "Azulones (ทัพน้ำเงินเข้ม)",
            "stadium": "Estadio Coliseum",
            "capacity": 17393,
            "manager": "José Bordalás",
            "founded": 1983,
            "primary_color": "#0000FF",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Coliseum Alfonso Pérez",
            "wiki_manager": "José Bordalás"
        },
        "Rayo Vallecano": {
            "thai_name": "ราโย บาเยกาโน",
            "nickname": "Franjirrojos (เดอะ เรด แบนด์)",
            "stadium": "Campo de Fútbol de Vallecas",
            "capacity": 14708,
            "manager": "Beñat San José",
            "founded": 1924,
            "primary_color": "#EE2526",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Campo de Fútbol de Vallecas",
            "wiki_manager": "Beñat San José"
        },
        "CA Osasuna": {
            "thai_name": "โอซาซูนา",
            "nickname": "Los Rojillos (ทัพแดงน้อย)",
            "stadium": "El Sadar",
            "capacity": 23576,
            "manager": "Luis Miguel Ramis",
            "founded": 1920,
            "primary_color": "#C31631",
            "secondary_color": "#0F284B",
            "wiki_stadium": "El Sadar Stadium",
            "wiki_manager": "Luis Miguel Ramis"
        },
        "Elche CF": {
            "thai_name": "เอลเช",
            "nickname": "Los Franjiverdes (เขียวคาดขาว)",
            "stadium": "Manuel Martínez Valero",
            "capacity": 33732,
            "manager": "Eder Sarabia",
            "founded": 1923,
            "primary_color": "#008751",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Estadio Manuel Martínez Valero",
            "wiki_manager": "Eder Sarabia"
        },
        "Levante UD": {
            "thai_name": "เลบันเต",
            "nickname": "Granotes (กบศึก)",
            "stadium": "Estadi Ciutat de València",
            "capacity": 26354,
            "manager": "Luís Castro",
            "founded": 1909,
            "primary_color": "#004D98",
            "secondary_color": "#A50044",
            "wiki_stadium": "Estadi Ciutat de València",
            "wiki_manager": "Luís Castro"
        },
        "Racing de Santander": {
            "thai_name": "ราซิน ซันตันเดร์",
            "nickname": "Los Verdiblancos (เขียว-ขาว)",
            "stadium": "El Sardinero",
            "capacity": 22222,
            "manager": "José Alberto López",
            "founded": 1913,
            "primary_color": "#006C35",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "El Sardinero",
            "wiki_manager": "José Alberto López"
        },
        "Deportivo de A Coruña": {
            "thai_name": "เดปอร์ติโบ ลา โกรุญญา",
            "nickname": "Herculinos (เดอะ บลูแอนด์ขาว)",
            "stadium": "Estadio Riazor",
            "capacity": 32490,
            "manager": "Antonio Hidalgo",
            "founded": 1906,
            "primary_color": "#004D98",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "Estadio Riazor",
            "wiki_manager": "Antonio Hidalgo"
        },
        "Málaga CF": {
            "thai_name": "มาลากา",
            "nickname": "Los Boquerones (ปลาจวดขาว)",
            "stadium": "La Rosaleda",
            "capacity": 30044,
            "manager": "Juanfran Funes",
            "founded": 1948,
            "primary_color": "#83C3F0",
            "secondary_color": "#FFFFFF",
            "wiki_stadium": "La Rosaleda Stadium",
            "wiki_manager": "Juanfran Funes"
        }
    }

    teams_list = []
    
    pos_map = {
        "GK": "ผู้รักษาประตู",
        "DF": "กองหลัง",
        "MF": "กองกลาง",
        "FW": "กองหน้า"
    }
    
    pos_short_map = {
        "GK": "GKP",
        "DF": "DEF",
        "MF": "MID",
        "FW": "FWD"
    }
    
    pos_id_map = {
        "GK": 1,
        "DF": 2,
        "MF": 3,
        "FW": 4
    }

    # Parallelize scraping of team details and rosters
    def scrape_team(item):
        wiki_title, meta = item
        badge_url = badge_mapping.get(wiki_title)
        if not badge_url:
            badge_url = "https://upload.wikimedia.org/wikipedia/commons/0/0f/LALIGA_logo_2023.svg"
            
        manager_img, _ = get_wiki_image_and_desc(meta["wiki_manager"])
        stadium_img, _ = get_wiki_image_and_desc(meta["wiki_stadium"])
        
        team_data = {
            "name_key": wiki_title,
            "badge_url": badge_url,
            "manager_image_url": manager_img,
            "stadium_image_url": stadium_img,
            "meta": meta
        }
        
        # Scrape roster
        players_temp = []
        encoded_title = urllib.parse.quote(wiki_title)
        club_url = f"https://en.wikipedia.org/wiki/{encoded_title}"
        
        try:
            req = urllib.request.Request(
                club_url, 
                headers={'User-Agent': 'LaLigaDashboardApp/1.0 (contact_pl@example.com)'}
            )
            context = ssl._create_unverified_context()
            with urllib.request.urlopen(req, context=context) as response:
                html = response.read().decode('utf-8')
                
            rows = re.findall(r'<tr[^>]*vcard[^>]*>.*?</tr>', html, re.DOTALL)
            
            for idx, r in enumerate(rows):
                num_match = re.search(r'<td style="text-align: center">(\d+)</td>', r)
                num = int(num_match.group(1)) if num_match else 0
                
                pos_match = re.search(r'<abbr title="([^"]+)">([^<]+)</abbr>', r)
                pos_code = pos_match.group(2) if pos_match else "MF"
                if pos_code not in pos_map:
                    pos_code = "MF"
                    
                name_match = re.search(r'<span class="fn"><a rel="mw:WikiLink" href="([^"]+)" title="([^"]+)">([^<]+)</a></span>', r)
                if not name_match:
                    name_match = re.search(r'<span class="fn">.*?<a[^>]*href="([^"]+)"[^>]*>([^<]+)</a>.*?</span>', r, re.DOTALL)
                
                if name_match:
                    wiki_link = name_match.group(1)
                    raw_name = name_match.group(2)
                    clean_name = re.sub(r'\s*\([^)]*\)', '', raw_name)
                    parsed_article_title = urllib.parse.unquote(wiki_link.split("/")[-1])
                    
                    players_temp.append({
                        "second_name": clean_name,
                        "web_name": clean_name,
                        "num": num,
                        "pos_code": pos_code,
                        "wiki_title": parsed_article_title
                    })
        except Exception as e:
            print(f"Error scraping squad for {wiki_title}: {e}")
            
        team_data["players"] = players_temp
        return team_data

    print("Fetching 20 team pages and squad tables concurrently...")
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as executor:
        scraped_teams_raw = list(executor.map(scrape_team, club_metadata.items()))

    # Build sequential structures and flatten player list for concurrent image resolution
    teams_list = []
    raw_players_temp = []
    
    team_id = 1
    player_id = 1
    
    for t in scraped_teams_raw:
        meta = t["meta"]
        wiki_title = t["name_key"]
        
        team_data = {
            "id": team_id,
            "code": team_id * 100,
            "name": wiki_title.replace(" CF", "").replace(" FC", "").replace(" CA ", ""),
            "short_name": wiki_title[:3].upper(),
            "thai_name": meta["thai_name"],
            "nickname": meta["nickname"],
            "stadium": meta["stadium"],
            "capacity": meta["capacity"],
            "manager": meta["manager"],
            "founded": meta["founded"],
            "primary_color": meta["primary_color"],
            "secondary_color": meta["secondary_color"],
            "badge_url": t["badge_url"],
            "manager_image_url": t["manager_image_url"],
            "stadium_image_url": t["stadium_image_url"]
        }
        teams_list.append(team_data)
        
        for p in t["players"]:
            num = p["num"]
            pos_code = p["pos_code"]
            
            player_data = {
                "id": player_id,
                "code": player_id * 10,
                "first_name": "",
                "second_name": p["second_name"],
                "web_name": p["web_name"],
                "team_id": team_id,
                "position_id": pos_id_map[pos_code],
                "position_name": pos_map[pos_code],
                "position_short": pos_short_map[pos_code],
                "price": f"€{round(4.0 + (num % 5) * 1.5, 1)}m",
                "price_raw": round(4.0 + (num % 5) * 1.5, 1),
                "selected_percent": f"{round((num % 10) * 2.3 + 1.1, 1)}%",
                "photo_url": "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png",
                "goals": num % 7,
                "assists": num % 4,
                "clean_sheets": num % 12,
                "points": num * 5 + 10,
                "form": f"{round((num % 4) * 1.2, 1)}",
                "wiki_title": p["wiki_title"]
            }
            raw_players_temp.append(player_data)
            player_id += 1
            
        team_id += 1

    print(f"Scraped squads. Fetching photos concurrently for {len(raw_players_temp)} players...")
    
    def process_single_player(p):
        img, desc = get_wiki_image_and_desc(p["wiki_title"])
        if img and verify_footballer(desc, p["wiki_title"]):
            p["photo_url"] = img
        del p["wiki_title"]
        return p

    # Use 50 workers for maximum speed
    with concurrent.futures.ThreadPoolExecutor(max_workers=50) as executor:
        players_list = list(executor.map(process_single_player, raw_players_temp))

    print(f"\nCompleted! Total Teams: {len(teams_list)}, Total Players: {len(players_list)}")
    
    output_data = {
        "teams": teams_list,
        "players": players_list
    }
    
    out_dir = "/Users/imnotsuperstar/Desktop/PL Englis/La Liga"
    if not os.path.exists(out_dir):
        os.makedirs(out_dir)
        
    out_file = os.path.join(out_dir, "data.js")
    with open(out_file, "w", encoding="utf-8") as f:
        f.write("// Spanish La Liga 2026/2027 Season Data\n")
        f.write("// Generated automatically from Wikipedia scraper\n")
        f.write("const PL_DATA = ")
        f.write(json.dumps(output_data, ensure_ascii=False, indent=2))
        f.write(";\n")
        
    print(f"La Liga data successfully saved to {out_file}")

if __name__ == "__main__":
    fetch_la_liga_data()
