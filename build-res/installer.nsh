; "ordo" in cmd, and "Open ORDO here" on a right click in a folder. For this user only.
!macro customInstall
  nsExec::Exec '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\install.mjs"'
  Pop $0
  WriteRegStr HKCU "Software\Classes\Directory\shell\ORDO" "" "Open ORDO here"
  WriteRegStr HKCU "Software\Classes\Directory\shell\ORDO" "Icon" "$INSTDIR\ORDO.exe"
  WriteRegStr HKCU "Software\Classes\Directory\shell\ORDO\command" "" '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\ordo.mjs" --window "%V."'
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\ORDO" "" "Open ORDO here"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\ORDO" "Icon" "$INSTDIR\ORDO.exe"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\ORDO\command" "" '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\ordo.mjs" --window "%V."'
!macroend

!macro customUnInstall
  ; An update removes the old version first: the command stays then.
  ${ifNot} ${isUpdated}
    nsExec::Exec '"$INSTDIR\resources\app\bin\node\node.exe" "$INSTDIR\resources\app\cli\install.mjs" --remove'
    Pop $0
    DeleteRegKey HKCU "Software\Classes\Directory\shell\ORDO"
    DeleteRegKey HKCU "Software\Classes\Directory\Background\shell\ORDO"
  ${endIf}
!macroend
