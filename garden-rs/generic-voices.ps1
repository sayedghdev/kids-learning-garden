$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$T=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$U=[Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$method=([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {$_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Length -eq 1 -and $_.GetGenericArguments().Length -eq 1})[0].MakeGenericMethod($U)
$s=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Options.SpeakingRate=0.90
$s.Voice=$T::AllVoices | Where-Object DisplayName -eq 'Microsoft Hoda'
if (!$s.Voice) {throw 'Microsoft Hoda is required'}
foreach($entry in @(@('genericWelcome','يَلّا نِلْعَبْ وِنِتْعَلِّمْ'),@('genericPraise','برافو عليك، شاطر'),@('personalizedPraise','برافو عليك يا يوسف'))){
$stream=$method.Invoke($null,@($s.SynthesizeTextToStreamAsync($entry[1]))).Result
$r=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
$f=[IO.File]::Create((Join-Path $PSScriptRoot ('audio\'+$entry[0]+'.wav')))
$r.CopyTo($f);$f.Dispose();$r.Dispose()
}

