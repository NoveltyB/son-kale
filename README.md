# Son Kale

Karanlık fantastik, izometrik 3D bir kale savunma oyunu. Ortadaki kaleyi korursun: gündüz şövalyenle yapı kurarsın, gece ölüler her yönden saldırır. Oyun kale düşene kadar sürer; her beşinci gece bir boss gelir.

**Oyna:** https://noveltyb.github.io/son-kale/

## Kontroller

| | Bilgisayar | Telefon (yan çevir) |
|---|---|---|
| Yürü | WASD / ok tuşları | Soldaki yön tuşları |
| Saldır (3 vuruşluk kombo) | Sol tık | Saldır |
| Kasırga | Sağ tık ya da Q | Kasırga |
| Takla | Shift | Kaçış |
| Zıpla | Boşluk | — |
| İnşa menüsü | E | İnşa |

Duvar kurarken ilk tık başlangıcı seçer, yürüdükçe duvar uzar, ikinci tık bitirir. Haritadaki variller, kasalar ve hazine sandıkları kırılınca altın verir. Kamplardaki güçlü yaratıkları kesersen kalıcı bir güç seçersin. Mini haritaya dokununca (bilgisayarda M) büyük harita açılır.

## Dosyalar

- `index.html`: oynanan sayfa. Elle değiştirme; `src/` içindeki dosyalardan `python3 build.py` ile üretilir.
- `src/`: oyunun kodu (`core.js` veriler, `assets.js` modeller, `sim.js` oyun mantığı, `ui.js` arayüz ve kontroller, `shell.html` sayfa iskeleti).
- `assets/`: 3D modeller, gömülü glTF (JSON) biçiminde.
- `lib/`, `three.module.min.js`: three.js r170 ve eklentileri.
- `tools/`: modelleri KayKit paketlerinden yeniden üretmek için betikler (`kk/` klasörüne paketleri indirip `@gltf-transform` ile çalıştırılır).

## Lisanslar

- 3D modeller: [KayKit](https://kaylousberg.com/) paketleri (Adventurers, Skeletons, Dungeon Remastered), Kay Lousberg, CC0.
- [three.js](https://threejs.org/), MIT lisansı.
