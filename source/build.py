# Reconstruit index.html à partir des fichiers de ce dossier : python source/build.py
import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
html=('<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#2a1f3a"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Pokéball Clickers"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="icons/icon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png"><link rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png"><title>Pokéball Clickers</title><style>\n'
 +r('style.css')+'</style></head><body>\n'+r('body.html')+'<script>\nconst ASSETS='+r('assets.json')+';\n'+r('core.js')+r('extra.js')+r('ctrl.js')+r('v15.js')+r('draw.js')+r('input.js')+r('v15ui.js')+r('ui.js').replace('/*TUTO*/',r('tuto.js')+r('cloud.js'))+'</script></body></html>')
open(os.path.join(d,'..','index.html'),'w',encoding='utf-8',newline='\n').write(html)
