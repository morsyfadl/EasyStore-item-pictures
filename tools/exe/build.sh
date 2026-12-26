#!/bin/sh
# Builds setup/Item Pictures.exe (needs mono-devel and mingw-w64 binutils). -sdk:4.5-api checks every call against the real .NET Framework 4.5
cd "$(dirname "$0")" || exit 1
x86_64-w64-mingw32-windres --preprocessor=gcc --preprocessor-arg=-E --preprocessor-arg=-xc --preprocessor-arg=-DRC_INVOKED -O res -i program.rc -o /tmp/program.res &&
mcs -sdk:4.5-api -target:winexe -platform:anycpu -optimize+ -win32res:/tmp/program.res -r:System.Windows.Forms.dll -r:System.Drawing.dll -r:System.IO.Compression.dll -out:"../../setup/Item Pictures.exe" program.cs
