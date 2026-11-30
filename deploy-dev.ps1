# Deploy the TEST copy of SAADI Team: https://saadi-team-dev.web.app (Firebase project saadi-team-dev, made-up staff).
# Same pages, rules and server code as the live Hub; firebase-config.dev.js is published as firebase-config.js.
# The server code sees it is running in saadi-team-dev: emails say [TEST], its own file bucket, Breathe never read.
# Copies to C:\NGL\deploy\saadi-team-dev first (the Firebase tools break on the "&" in the OneDrive folder name).
#   .\deploy-dev.ps1                  site + rules + functions
#   .\deploy-dev.ps1 hosting          just the site
param([string]$only = "hosting,firestore:rules,functions")
$ErrorActionPreference = "Stop"
$env:Path = "C:\Program Files\nodejs;$env:APPDATA\npm;" + $env:Path
$src = $PSScriptRoot
$dst = "C:\NGL\deploy\saadi-team-dev"
if (Test-Path "$dst\site") { Remove-Item -Recurse -Force "$dst\site" }
New-Item -ItemType Directory -Force "$dst\functions", "$dst\site" | Out-Null
# the site: everything a browser needs, nothing else
Get-ChildItem $src -File | Where-Object { $_.Extension -in ".html", ".js", ".css", ".png", ".ico", ".json", ".webmanifest" -and $_.Name -notin "firebase.json", "firebase-config.dev.js", "build-bookmarklet.js" } | Copy-Item -Destination "$dst\site"
Copy-Item "$src\team" "$dst\site\team" -Recurse -Force
Copy-Item "$src\firebase-config.dev.js" "$dst\site\firebase-config.js" -Force
Set-Content "$dst\site\robots.txt" "User-agent: *`nDisallow: /" -Encoding ascii
# rules and server code
Copy-Item "$src\firestore.rules" $dst -Force
Copy-Item "$src\functions\index.js", "$src\functions\package.json" "$dst\functions" -Force
if (Test-Path "$src\functions\package-lock.json") { Copy-Item "$src\functions\package-lock.json" "$dst\functions" -Force }
@'
{
  "hosting": { "public": "site", "ignore": ["**/.*"], "redirects": [ { "source": "/", "destination": "/people.html", "type": 302 }, { "source": "/index.html", "destination": "/people.html", "type": 302 } ], "headers": [ { "source": "**", "headers": [ { "key": "X-Robots-Tag", "value": "noindex" } ] } ] },
  "firestore": { "rules": "firestore.rules" },
  "functions": [ { "source": "functions", "codebase": "team", "runtime": "nodejs22", "ignore": ["node_modules", ".git", "*.log", "test"] } ]
}
'@ | Set-Content "$dst\firebase.json" -Encoding ascii
'{ "projects": { "default": "saadi-team-dev" } }' | Set-Content "$dst\.firebaserc" -Encoding ascii
Push-Location "$dst\functions"; npm install --no-fund --no-audit --loglevel=error; Pop-Location
Push-Location $dst
firebase deploy --only $only --project saadi-team-dev --non-interactive --force
Pop-Location
