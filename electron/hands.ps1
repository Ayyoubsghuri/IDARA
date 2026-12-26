# The selected text of the program in front (as Ctrl+C does), and a text written in its place (as Ctrl+V does).
# What the user had copied is put back each time. Orders come on the input, one by line: "take", "put <base64>".
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class Hand {
  [DllImport("user32.dll")] static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr w);
  [DllImport("user32.dll")] public static extern uint GetClipboardSequenceNumber();
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr w, StringBuilder s, int n);
  public static string ClassOf(IntPtr w) { var s = new StringBuilder(256); GetClassName(w, s, 256); return s.ToString(); }
  // The keys of the shortcut are still held: they are let go first.
  public static void Free() { foreach (byte k in new byte[] { 0x10, 0xA0, 0xA1, 0x11, 0xA2, 0xA3, 0x12, 0xA4, 0xA5, 0x5B, 0x5C, 0x20 }) if ((GetAsyncKeyState(k) & 0x8000) != 0) keybd_event(k, 0, 2, UIntPtr.Zero); }
  public static void Ctrl(byte key) { keybd_event(0x11, 0, 0, UIntPtr.Zero); keybd_event(key, 0, 0, UIntPtr.Zero); keybd_event(key, 0, 2, UIntPtr.Zero); keybd_event(0x11, 0, 2, UIntPtr.Zero); }
}
'@
$utf8 = New-Object System.Text.UTF8Encoding $false
$script:front = [IntPtr]::Zero

# In a console Ctrl+C stops the program that runs: nothing is sent there.
function IsConsole($w) { [Hand]::ClassOf($w) -match '^(ConsoleWindowClass|CASCADIA_HOSTING_WINDOW_CLASS|PseudoConsoleWindow|mintty|PuTTY|VirtualConsoleClass)$|WezTerm|Alacritty' }
function Keep {
  $new = New-Object System.Windows.Forms.DataObject
  try {
    $old = [System.Windows.Forms.Clipboard]::GetDataObject()
    if ($old) { foreach ($f in 'UnicodeText', 'HTML Format', 'Rich Text Format', 'FileDrop', 'Bitmap', 'Preferred DropEffect') { try { if ($old.GetDataPresent($f)) { $d = $old.GetData($f); if ($null -ne $d) { $new.SetData($f, $d) } } } catch {} } }
  } catch {}
  $new
}
function Back($kept) {
  try { if ($kept.GetFormats().Length) { [System.Windows.Forms.Clipboard]::SetDataObject($kept, $true, 5, 60) } else { [System.Windows.Forms.Clipboard]::Clear() } } catch {}
}

[Console]::Out.WriteLine('ready')
while ($null -ne ($order = [Console]::In.ReadLine())) {
  $out = 'text '
  try {
    if ($order -eq 'take') {
      $script:front = [Hand]::GetForegroundWindow()
      if (-not (IsConsole $script:front)) {
        $kept = Keep
        $n = [Hand]::GetClipboardSequenceNumber()
        [Hand]::Free(); Start-Sleep -Milliseconds 30
        [Hand]::Ctrl(0x43)
        for ($i = 0; $i -lt 24 -and [Hand]::GetClipboardSequenceNumber() -eq $n; $i++) { Start-Sleep -Milliseconds 25 }
        # Nothing selected: the clipboard did not move, it stays as it is.
        if ([Hand]::GetClipboardSequenceNumber() -ne $n) {
          Start-Sleep -Milliseconds 60
          $t = [System.Windows.Forms.Clipboard]::GetText([System.Windows.Forms.TextDataFormat]::UnicodeText)
          Back $kept
          $out = 'text ' + [Convert]::ToBase64String($utf8.GetBytes([string]$t))
        }
      }
    } elseif ($order -like 'put *') {
      $out = 'no'
      $t = $utf8.GetString([Convert]::FromBase64String($order.Substring(4)))
      if ($script:front -ne [IntPtr]::Zero -and -not (IsConsole $script:front)) {
        if ([Hand]::GetForegroundWindow() -ne $script:front) { [void][Hand]::SetForegroundWindow($script:front); Start-Sleep -Milliseconds 150 }
        if ([Hand]::GetForegroundWindow() -eq $script:front) {
          $kept = Keep
          [System.Windows.Forms.Clipboard]::SetText(($t -replace "`r?`n", "`r`n"), [System.Windows.Forms.TextDataFormat]::UnicodeText)
          [Hand]::Free(); Start-Sleep -Milliseconds 30
          [Hand]::Ctrl(0x56)
          Start-Sleep -Milliseconds 500
          Back $kept
          $out = 'ok'
        }
      }
    }
  } catch { if ($order -like 'put *') { $out = 'no' } }
  [Console]::Out.WriteLine($out)
}
