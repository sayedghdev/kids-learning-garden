param([ValidateSet('Kids','Yusef')][string]$Variant='Yusef')
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
Set-Location $PSScriptRoot
$bt='C:\Android\Sdk\build-tools\34.0.0'
$jar='C:\Android\Sdk\platforms\android-34\android.jar'
$dest="..\distribution\v2.7.3\$Variant-Garden-2.7.3.apk"
$build="work/build-$Variant"
New-Item -ItemType Directory -Force "$build/assets","$build/classes","$build/dex","$build/src" | Out-Null
Copy-Item "..\distribution\v2.7.3\$Variant-Garden-2.7.3.html" "$build/assets/index.html"
$manifest=Get-Content AndroidManifest.xml -Raw -Encoding UTF8
$javaSource=Get-Content Garden.java -Raw -Encoding UTF8
if($Variant -eq 'Yusef'){
 $manifest=$manifest.Replace('eg.garden.kids','eg.garden.yusef').Replace('بستان الأطفال','بستان يوسف')
 $javaSource=$javaSource.Replace('eg.garden.kids','eg.garden.yusef')
}
$utf8=New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Join-Path $PSScriptRoot "$build/AndroidManifest.xml"),$manifest,$utf8)
[IO.File]::WriteAllText((Join-Path $PSScriptRoot "$build/src/Garden.java"),$javaSource,$utf8)
& "$bt\aapt.exe" package -f -M "$build/AndroidManifest.xml" -S res -A "$build/assets" -I $jar -F "$build/base.apk"
if($LASTEXITCODE){throw 'Android resource packaging failed'}
javac --release 8 -classpath $jar -d "$build/classes" "$build/src/Garden.java"
if($LASTEXITCODE){throw 'Java compilation failed'}
$files=(Get-ChildItem "$build/classes" -Recurse -Filter *.class).FullName
java -cp "$bt\lib\d8.jar" com.android.tools.r8.D8 --lib $jar --min-api 24 --output "$build/dex" $files
if($LASTEXITCODE){throw 'DEX compilation failed'}
Push-Location "$build/dex"
try { & "$bt\aapt.exe" add ../base.apk classes.dex; if($LASTEXITCODE){throw 'DEX packaging failed'} } finally {Pop-Location}
& "$bt\zipalign.exe" -f 4 "$build/base.apk" "$build/aligned.apk"
if($LASTEXITCODE){throw 'Alignment failed'}
if (!(Test-Path work/test.jks)){keytool -genkeypair -alias garden -keystore work/test.jks -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=Garden Test'}
java -jar "$bt\lib\apksigner.jar" sign --ks work/test.jks --ks-pass pass:android --out $dest "$build/aligned.apk"
if($LASTEXITCODE){throw 'Signing failed'}
java -jar "$bt\lib\apksigner.jar" verify --verbose $dest
if($LASTEXITCODE){throw 'Signature verification failed'}
& "$bt\aapt.exe" dump badging $dest | Select-Object -First 6
