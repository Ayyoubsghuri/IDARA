; "idara" in cmd, and "Open IDARA here" on a right click in a folder. For this user only.
; The app was called ORDO before 1.45. It has the same appId, so this Setup takes the place of ORDO.
!ifndef BUILD_UNINSTALLER
; electron-builder leaves these out when there is a customCheckAppRunning; _CHECK_APP_RUNNING needs them.
!include "getProcessInfo.nsh"
Var pid
!macro customCheckAppRunning
  !insertmacro IS_POWERSHELL_AVAILABLE
  Push $R7
  Push $R8
  ; The page of the folder adds \IDARA to the folder of ORDO.
  StrCpy $R7 $INSTDIR "" -11
  ${if} $R7 == "\ORDO\IDARA"
    StrCpy $INSTDIR $INSTDIR -6
  ${endIf}
  ; ORDO may be open in that folder: it is closed first.
  !insertmacro _CHECK_APP_RUNNING
  ; Then IDARA goes in a folder of its own name beside it, and ORDO is removed.
  StrCpy $R7 $INSTDIR "" -5
  ${if} $R7 == "\ORDO"
    StrCpy $R8 $INSTDIR -5
    StrCpy $INSTDIR "$R8\IDARA"
    StrCpy $appExe "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  ${endIf}
  Pop $R8
  Pop $R7
!macroend
!endif

!macro customInstall
  DeleteRegKey HKCU "Software\Classes\Directory\shell\ORDO"
  DeleteRegKey HKCU "Software\Classes\Directory\Background\shell\ORDO"
  nsExec::Exec '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\install.mjs"'
  Pop $0
  WriteRegStr HKCU "Software\Classes\Directory\shell\IDARA" "" "Open IDARA here"
  WriteRegStr HKCU "Software\Classes\Directory\shell\IDARA" "Icon" "$INSTDIR\IDARA.exe"
  WriteRegStr HKCU "Software\Classes\Directory\shell\IDARA\command" "" '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\ordo.mjs" --window "%V."'
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\IDARA" "" "Open IDARA here"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\IDARA" "Icon" "$INSTDIR\IDARA.exe"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\IDARA\command" "" '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\ordo.mjs" --window "%V."'
!macroend

!macro customUnInstall
  ; An update removes the old version first: the command stays then.
  ${ifNot} ${isUpdated}
    nsExec::Exec '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\install.mjs" --remove'
    Pop $0
    DeleteRegKey HKCU "Software\Classes\Directory\shell\IDARA"
    DeleteRegKey HKCU "Software\Classes\Directory\Background\shell\IDARA"
  ${endIf}
!macroend
