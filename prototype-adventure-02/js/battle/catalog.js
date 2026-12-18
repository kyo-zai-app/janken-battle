window.adventureCatalog=[{"id": "41", "label": "森41", "name": "シダの森", "images": ["wood.webp"]}, {"id": "R2-A2", "label": "R2-A2", "name": "白樺とふたつの滝", "images": ["bank.webp", "body.webp", "forest.webp", "sprig.webp", "wing.webp"]}, {"id": "R2-A1", "label": "R2-A1", "name": "木の根のくぐり道", "images": ["bank.webp", "forest.webp", "leaf.webp", "sprig.webp"]}, {"id": "R2-B2", "label": "R2-B2", "name": "柳と菖蒲のほとり", "images": ["canopy.webp", "meadow.webp"]}, {"id": "R2-A3", "label": "R2-A3", "name": "月の出を待つ森", "images": ["bank.webp", "forest.webp", "sprig.webp", "wing.webp"]}, {"id": "12", "label": "森12", "name": "光る花の森", "images": ["paper.webp"]}, {"id": "17", "label": "森17", "name": "丸木橋と小川", "images": ["wood.webp"]}, {"id": "R2-C2", "label": "R2-C2", "name": "どんぐり門の向こう", "images": ["bell.webp", "bells.webp", "chime.webp", "chimes.webp", "foliage.webp", "oak.webp", "plate.webp", "shoot.webp"]}];

const files={},factories={};
for(const item of window.adventureCatalog){
 files[item.id]=Object.fromEntries(item.images.map(name=>[name,new URL('forests/'+item.id+'/'+name,document.baseURI).href]));
}
