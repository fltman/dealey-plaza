#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

echo 'Looking for a connected Apple TV in Xcode…'
tv=$(xcrun xcdevice list --timeout 8 | node -e '
 const devices = JSON.parse(require("node:fs").readFileSync(0, "utf8"))
 const tvs = devices.filter(d => d.platform === "com.apple.platform.appletvos" &&
                            !d.simulator && d.available && d.identifier)
 if (tvs.length !== 1) {
   console.error(tvs.length ? "More than one Apple TV found. Choose the right device in Xcode and press ⌘R." :
     "No Apple TV available. Wake the device and check the connection in Xcode → Devices and Simulators.")
   process.exit(1)
 }
 console.error("Installing Dealey Plaza on " + tvs[0].name)
 console.log(tvs[0].identifier)
')
if [[ ! -d node_modules/three ]]; then npm ci --omit=dev; fi
npm run build:tv
derived="$HOME/Library/Developer/Xcode/DerivedData/DealeyPlaza-DeviceBuild"
xcodebuild -quiet -project tvOS/DealeyPlaza.xcodeproj -scheme DealeyPlaza \
  -configuration Debug -destination "platform=tvOS,id=$tv" \
  -derivedDataPath "$derived" -allowProvisioningUpdates build
app="$derived/Build/Products/Debug-appletvos/DealeyPlaza.app"
bundle=$(/usr/bin/plutil -extract CFBundleIdentifier raw "$app/Info.plist")
[[ "$bundle" == "se.brattoo.DealeyPlaza" && -f "$app/Assets.car" ]] || exit 1
/usr/bin/codesign --verify --strict "$app"
xcrun devicectl device install app --device "$tv" "$app"
xcrun devicectl device process launch --device "$tv" --terminate-existing "$bundle"
echo "Dealey Plaza is running. Scan the QR code on the TV to join."
