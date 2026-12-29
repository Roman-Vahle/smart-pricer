# Run against a LOCAL development database only, with Spring Boot running.
# Requires Windows PowerShell 5.1 or PowerShell 7. No external modules.
# Creates two disposable accounts. No real account credentials are needed.
#Requires -Version 5.1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
$handler = [System.Net.Http.HttpClientHandler]::new()
$handler.AllowAutoRedirect = $false
$handler.UseCookies = $false
$handler.UseProxy = $false
$client = [System.Net.Http.HttpClient]::new($handler)
$client.BaseAddress = [Uri]'http://localhost:8080/api/users'
$client.Timeout = [TimeSpan]::FromSeconds(15)

function Invoke-AccountCheck {
    param([string]$Label, [string]$Method, [string]$Path, [int[]]$Expected,
          [hashtable]$Payload, [string]$Token)
    $verb = [System.Net.Http.HttpMethod]::new($Method)
    $req = [System.Net.Http.HttpRequestMessage]::new($verb, "/api/users$Path")
    $res = $null
    try {
        if ($Token) {
            $req.Headers.Authorization = [System.Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $Token)
        }
        if ($null -ne $Payload) {
            $json = ConvertTo-Json -InputObject $Payload -Compress
            $req.Content = [System.Net.Http.StringContent]::new($json, [Text.Encoding]::UTF8, 'application/json')
        }
        $res = $client.SendAsync($req).GetAwaiter().GetResult()
        $code = [int]$res.StatusCode
        if ($code -notin $Expected) {
            throw "$Label ($Method /api/users$Path) expected $($Expected -join ' or '), got $code."
        }
        Write-Host "HTTP $code  $Label"
        if ($code -in @(200,201)) {
            $raw = $res.Content.ReadAsStringAsync().GetAwaiter().GetResult()
            try { return (ConvertFrom-Json -InputObject $raw) }
            catch { throw "$Label returned invalid JSON." }
        }
    } finally {
        if ($null -ne $res) { $res.Dispose() }
        $req.Dispose()
    }
}

function Start-FixtureLogin($Email, $Password, $AccountId) {
    $body = @{userEmail=$Email; userPassword=$Password}
    $login = Invoke-AccountCheck 'Sign in to test account' POST '/login' 200 $body
    if (!$login.token -or $login.user.userId -ne $AccountId -or $login.user.userEmail -ne $Email) {
        throw 'Login did not return a token and the expected test identity.'
    }
    return $login.token
}

function Assert-TestProfile($Profile, $Account, $Name) {
    if ($Profile.userId -ne $Account.Id -or $Profile.userEmail -ne $Account.Email -or
        $Profile.userName -cne $Name -or $Profile.PSObject.Properties['userPassword']) {
        throw 'Profile fields differ from expected values or include a password field.'
    }
}

$fixtures = @()
$run = [guid]::NewGuid().ToString('N')
$cleanupFailed = $false
try {
    Invoke-AccountCheck 'Anonymous profile read' GET '/me' 401
    foreach ($suffix in @('a','b')) {
        $email = "sp-$run-$suffix@example.com"
        $password = [guid]::NewGuid().ToString('N') + 'Aa1!'
        $body = @{userName="Test$suffix"; userEmail=$email; userPassword=$password}
        $created = Invoke-AccountCheck 'Register disposable user' POST '' 201 $body
        if (!$created.userId -or $created.userEmail -ne $email) { throw 'Unexpected registration response.' }
        $account = [pscustomobject]@{Id=$created.userId; Email=$email; Token=$null; Password=$password}
        $fixtures += $account
        $account.Token = Start-FixtureLogin $email $password $account.Id
    }
    $a, $b = $fixtures
    if ($a.Id -eq $b.Id) { throw 'Expected distinct accounts.' }
    $t = $a.Token
    $me = Invoke-AccountCheck 'Read own profile' GET '/me' 200 -Token $t
    Assert-TestProfile $me $a 'Testa'

    # Use only our own disposable ID and a no-op payload for retired routes.
        Invoke-AccountCheck 'Retired directory' GET '' @(404,405) -Token $t
        Invoke-AccountCheck 'Retired ID read' GET "/$($a.Id)" @(404,405) -Token $t
        Invoke-AccountCheck 'Retired ID update' PUT "/$($a.Id)" @(404,405) @{userName='Testa';userEmail=$a.Email} $t

        $profile = @{userName='ProfileUpdated';userEmail="sp-$run-edited@example.com"}
        Invoke-AccountCheck 'Anonymous profile update' PUT '/me' 401 $profile
        $updated = Invoke-AccountCheck 'Change name and email' PUT '/me' 200 $profile $t
        $a.Email = $profile.userEmail
        Assert-TestProfile $updated $a 'ProfileUpdated'
        $profile.userName = 'NameOnly'
        $updated = Invoke-AccountCheck 'Keep own email' PUT '/me' 200 $profile $t
        Assert-TestProfile $updated $a 'NameOnly'
        Invoke-AccountCheck 'Duplicate email' PUT '/me' 409 @{userName='Other';userEmail=$b.Email} $t
        Invoke-AccountCheck 'Invalid email' PUT '/me' 400 @{userName='Other';userEmail='invalid'} $t
        Invoke-AccountCheck 'Blank name' PUT '/me' 400 @{userName='  ';userEmail=$a.Email} $t
        Invoke-AccountCheck 'Name over 50 characters' PUT '/me' 400 @{userName=('x' * 51);userEmail=$a.Email} $t
        $me = Invoke-AccountCheck 'Confirm saved profile after rejections' GET '/me' 200 -Token $t
        Assert-TestProfile $me $a 'NameOnly'

        $old = $a.Password
            $new = [guid]::NewGuid().ToString('N') + 'Aa1!'
            $change = @{currentPassword=$old;newPassword=$new}
            Invoke-AccountCheck 'Anonymous password update' PUT '/me/password' 401 $change
            Invoke-AccountCheck 'Wrong current password' PUT '/me/password' 400 @{currentPassword='WrongFixture1!';newPassword=$new} $t
            Invoke-AccountCheck 'Unchanged password' PUT '/me/password' 400 @{currentPassword=$old;newPassword=$old} $t
            Invoke-AccountCheck 'Short password' PUT '/me/password' 400 @{currentPassword=$old;newPassword='abc'} $t
            Invoke-AccountCheck 'Change password' PUT '/me/password' 204 $change $t
            $a.Password = $new
            Invoke-AccountCheck 'Previous password rejected' POST '/login' 401 @{userEmail=$a.Email;userPassword=$old}
            $a.Token = Start-FixtureLogin $a.Email $new $a.Id
            $me = Invoke-AccountCheck 'Read profile with fresh token' GET '/me' 200 -Token $a.Token
            Assert-TestProfile $me $a 'NameOnly'
            $other = Invoke-AccountCheck 'Second account unchanged' GET '/me' 200 -Token $b.Token
            Assert-TestProfile $other $b 'Testb'
        } finally {
            foreach ($fixture in $fixtures) {
                try {
                    if (!$fixture.Token) { throw 'Missing verified token.' }
                    $identity = Invoke-AccountCheck 'Verify cleanup identity' GET '/me' 200 -Token $fixture.Token
                    if ($identity.userId -ne $fixture.Id -or $identity.userEmail -ne $fixture.Email) {
                        throw 'Cleanup identity mismatch.'
                    }
                    Invoke-AccountCheck 'Remove disposable account' DELETE '/me' 204 -Token $fixture.Token
                } catch {
                    $cleanupFailed = $true
                    Write-Warning "Cleanup incomplete for test user ID $($fixture.Id). Check local database."
                }
            }
            $client.Dispose()
        }
        if ($cleanupFailed) { throw 'API checks passed but cleanup was incomplete.' }
        Write-Host 'PASS: All account checks passed and both test accounts were removed.' -ForegroundColor Green