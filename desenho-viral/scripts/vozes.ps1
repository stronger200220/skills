# Gera uma voz por personagem: audio/<id>.wav + audio/<id>.json (tempo de cada palavra).
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File vozes.ps1 <projeto>
# No roteiro.json: "elenco": { "nome": { "voz": "Maria", "tom": 1.4, "velocidade": 1.15 } } e "quem": "nome" em cada cena com fala.
# Arquivo mantido em ASCII: o PowerShell 5.1 le .ps1 sem BOM como ANSI.
param([string]$Projeto = '.')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media, ContentType = WindowsRuntime]
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media, ContentType = WindowsRuntime]
$vozes = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$r = Get-Content -Raw -Encoding UTF8 (Join-Path $Projeto 'roteiro.json') | ConvertFrom-Json
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and
  $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$asTask = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
$dir = Join-Path $Projeto 'audio'; $null = New-Item -ItemType Directory -Force $dir
$utf8 = New-Object System.Text.UTF8Encoding $false
foreach ($c in $r.cenas) {
  $texto = if ($c.pronuncia) { $c.pronuncia } else { $c.fala }
  if (-not $texto) { continue }
  $p = if ($c.quem) { $r.elenco.($c.quem) } else { $null }
  if (-not $p) { throw "Cena '$($c.id)': 'quem' precisa ser um nome do elenco. Recebido: '$($c.quem)'" }
  $v = $vozes | Where-Object { $_.DisplayName -like "*$($p.voz)*" } | Select-Object -First 1
  if (-not $v) { throw "Voz '$($p.voz)' nao instalada. Disponiveis: $(($vozes | ForEach-Object DisplayName) -join ', ')" }
  $vel = if ($p.velocidade) { [double]$p.velocidade } else { 1.15 }
  $tom = if ($p.tom) { [double]$p.tom } else { 1.0 }
  $wav = Join-Path $dir "$($c.id).wav"; $js = Join-Path $dir "$($c.id).json"
  $chave = "$($v.DisplayName)|$vel|$tom|$texto"
  if (Test-Path $wav) {
    # wav sem json = gravacao do usuario; nunca sobrescrever
    if (-not (Test-Path $js)) { "mantido (audio do usuario): $($c.id)"; continue }
    if ((Get-Content -Raw -Encoding UTF8 $js | ConvertFrom-Json).chave -eq $chave) { "sem mudanca: $($c.id)"; continue }
  }
  $s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
  $s.Voice = $v; $s.Options.SpeakingRate = $vel; $s.Options.AudioPitch = $tom; $s.Options.IncludeWordBoundaryMetadata = $true
  $t = $asTask.Invoke($null, @($s.SynthesizeTextToStreamAsync($texto))); $t.Wait(); $st = $t.Result
  $pal = @()
  foreach ($tr in $st.TimedMetadataTracks) { if ($tr.Id -eq 'SpeechWord') { foreach ($q in $tr.Cues) {
    $pal += ,@([int]$q.StartPositionInInput, [math]::Round($q.StartTime.TotalSeconds, 3)) } } }
  $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($st)
  $fs = [System.IO.File]::Create($wav); $in.CopyTo($fs); $fs.Close(); $in.Close(); $s.Dispose()
  $o = @{ chave = $chave; palavras = $(if ($c.pronuncia) { @() } else { $pal }) }
  [System.IO.File]::WriteAllText($js, (ConvertTo-Json $o -Depth 5 -Compress), $utf8)
  "gerado: $($c.id) [$($c.quem)]"
}
