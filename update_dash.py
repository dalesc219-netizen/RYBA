import re
with open("src/modules/Dashboard/Dashboard.tsx", "r", encoding="utf-8") as f: content = f.read()
content = content.replace("import { useState } from 'react';", "import { useState } from 'react';\nimport { Link } from 'react-router-dom';")
content = re.sub(r'<a href="#" className="([^"]+)">\s*<LineChart', r'<Link to="/" className="\1" onClick={() => setIsDrawerOpen(false)}>\n            <LineChart', content)
content = re.sub(r'<a href="#" className="([^"]+)">\s*<Map', r'<Link to="/map" className="\1" onClick={() => setIsDrawerOpen(false)}>\n            <Map', content)
content = re.sub(r'<a href="#" className="([^"]+)">\s*<BookOpen', r'<Link to="/diary" className="\1" onClick={() => setIsDrawerOpen(false)}>\n            <BookOpen', content)
content = content.replace("</a>", "</Link>")
with open("src/modules/Dashboard/Dashboard.tsx", "w", encoding="utf-8") as f: f.write(content)
