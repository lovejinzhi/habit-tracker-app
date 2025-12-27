# 习惯养成App 发布脚本
# 使用方法: .\release.ps1 [patch|minor|major]
# 例如: .\release.ps1 patch  (版本号从 2.0.0 变为 2.0.1)

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("patch", "minor", "major")]
    [string]$VersionType = "patch"
)

Write-Host "🚀 开始发布流程..." -ForegroundColor Green

# 1. 更新版本号
Write-Host "`n📦 更新版本号 ($VersionType)..." -ForegroundColor Yellow
npm version $VersionType --no-git-tag-version

# 获取新版本号
$packageJson = Get-Content -Path "package.json" | ConvertFrom-Json
$newVersion = $packageJson.version
Write-Host "   新版本号: $newVersion" -ForegroundColor Cyan

# 2. 同步更新 app.json 的版本号
Write-Host "`n📱 同步 app.json 版本号..." -ForegroundColor Yellow
$appJson = Get-Content -Path "app.json" -Raw | ConvertFrom-Json
$appJson.expo.version = $newVersion
# versionCode 自动由 EAS 递增
$appJson | ConvertTo-Json -Depth 10 | Set-Content -Path "app.json" -Encoding UTF8
Write-Host "   app.json 已更新" -ForegroundColor Cyan

# 3. 更新 README 中的版本徽章
Write-Host "`n📝 更新 README 版本徽章..." -ForegroundColor Yellow
$readme = Get-Content -Path "README.md" -Raw
$readme = $readme -replace "版本-[\d\.]+", "版本-$newVersion"
$readme | Set-Content -Path "README.md" -Encoding UTF8
Write-Host "   README.md 已更新" -ForegroundColor Cyan

# 4. 提交到 Git
Write-Host "`n📤 提交到 Git..." -ForegroundColor Yellow
git add .
git commit -m "release: v$newVersion"
git tag "v$newVersion"
Write-Host "   已创建标签: v$newVersion" -ForegroundColor Cyan

# 5. 推送到 GitHub
Write-Host "`n🌐 推送到 GitHub..." -ForegroundColor Yellow
git push
git push --tags
Write-Host "   已推送到 GitHub" -ForegroundColor Cyan

# 6. 构建 APK
Write-Host "`n🔨 开始构建 APK..." -ForegroundColor Yellow
Write-Host "   (EAS 会自动递增 versionCode)" -ForegroundColor Gray
npx eas build --platform android --profile preview --non-interactive

Write-Host "`n✅ 发布完成！" -ForegroundColor Green
Write-Host "   版本: v$newVersion" -ForegroundColor Cyan
Write-Host "   下一步: 构建完成后从 Expo Dashboard 下载 APK" -ForegroundColor Gray
Write-Host "   然后在 GitHub Releases 创建 v$newVersion 发布" -ForegroundColor Gray
