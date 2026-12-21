# src/ altındaki parçaları birleştirip oynanabilir index.html üretir.
s=open('src/shell.html').read()
js='\n'.join(open('src/'+f).read() for f in ['core.js','assets.js','sim.js','ui.js'])
open('index.html','w').write(s.replace('/*JS*/',js))
print('index.html', len(s)+len(js))
