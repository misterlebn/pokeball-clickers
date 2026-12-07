# Reconstruit index.html à partir des fichiers de ce dossier : python source/build.py
import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
html=('<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pokéball Clickers</title><style>\n'
 +r('style.css')+'</style></head><body>\n'+r('body.html')+'<script>\nconst ASSETS='+r('assets.json')+';\n'+r('core.js')+r('extra.js')+r('draw.js')+r('ui.js').replace('/*TUTO*/',r('tuto.js')+r('cloud.js'))+'</script></body></html>')
open(os.path.join(d,'..','index.html'),'w',encoding='utf-8',newline='\n').write(html)
