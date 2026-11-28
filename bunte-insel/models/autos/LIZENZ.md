# Fahrzeug-Modelle der Bunten Insel – Herkunft und Lizenz

Alle Fahrzeuge in diesem Ordner stammen von [Sketchfab](https://sketchfab.com) und stehen unter
**Creative Commons Attribution 4.0 (CC BY 4.0)** – https://creativecommons.org/licenses/by/4.0/
(Nutzung und Weitergabe erlaubt, auch kommerziell, **Namensnennung Pflicht**). Vielen Dank an die Urheber!

| Datei | Modell | Urheber*in |
|---|---|---|
| `car.glb` (Auto, Verkehr), `taxi.glb` (Taxi), `police.glb` (Polizeiauto), `ambulance.glb` (Krankenwagen) | [„4 Low Poly Toon City Cars“](https://sketchfab.com/3d-models/4-low-poly-toon-city-cars-cdce7c9c2a17473cadd03ce4746b4f13) | Viktor Tselikov (tselikov.viktor) |
| `bus.glb` (Bus) | [„Stylized Bus 3D Model“](https://sketchfab.com/3d-models/stylized-bus-3d-model-207af6ea41b8421da589b9dafa8e760e) | Skill Artist (SkillArtist) |
| `ice.glb` (Eiswagen) | [„Ice Cream Truck“](https://sketchfab.com/3d-models/ice-cream-truck-b8b1294228044e64af8bfbae82c80ac0) | Bogdan Strielecki (strielecki) |
| `fire.glb` (Feuerwehr) | [„Low Poly Fire Truck“](https://sketchfab.com/3d-models/low-poly-fire-truck-48557913856d48bab083a0fa05019f69) | JohnnySix (therealjohnnysix) |
| `tractor.glb` (Traktor) | [„Tractor 3D Rigged Model, Free Download“](https://sketchfab.com/3d-models/tractor-3d-rigged-model-free-download-eae78b5906ec445aacac098206662ff6) | MKModels (ProfessionalModels) |
| `bike.glb` (Motorrad/Roller) | [„3D Stylized Motorcycle“](https://sketchfab.com/3d-models/3d-stylized-motorcycle-e08da745599f48bcbced66faf6c7faa6) | Alex Jung (AlexJung1216) |
| `limo.glb` (Limousine) | [„Limousine Toon Car low-Poly“](https://sketchfab.com/3d-models/limousine-toon-car-low-poly-77ea8ca2306d4bacaffe885c95c59b96) | Marco Zakaria (marcoZakaria) |
| `mower.glb` (Aufsitzmäher) | [„Lawn Tractor“](https://sketchfab.com/3d-models/lawn-tractor-97ec916314324ed8a828176f3d310f82) | mirrol |
| `scooter.glb` (Tretroller) | [„Kick Scooter“](https://sketchfab.com/3d-models/kick-scooter-bd1bbc60b01a4fbd9b5277264f34e1e8) | kasym.hashim |
| `boat.glb` (Segelboot) | [„Sailboat Low Poly“](https://sketchfab.com/3d-models/sailboat-low-poly-767f97af37244eed8b777b866f4e2651) | rem.yza (remyza) |
| `heli.glb` (Hubschrauber) | [„Low Poly Helicopter“](https://sketchfab.com/3d-models/low-poly-helicopter-5bbed2de9baa4a13a7faa72653b78b64) | antonmoek |

**Änderungen:** Aus dem Auto-Paket wurde je ein Fahrzeug herausgelöst; alle Modelle wurden ausgerichtet (vorne = +Z), auf Länge 1 m
normiert, Animationen entfernt, zu dichte Netze vereinfacht, Texturen auf höchstens 512 px verkleinert und als JPEG gespeichert
(`bunte-insel-src/build-autos.mjs`). Im Spiel werden sie auf die Fahrzeuggröße gebracht; Autos in Wunschfarbe werden zur Laufzeit
umgefärbt (Taxi gelb), das Taxi bekommt ein Dachschild (`js/autos.js`).

Das Autoradio spielt die eigenen Sender der Funkwelle live von laut.fm (`stream.laut.fm`, Titel über `api.laut.fm`); dafür wird nichts kopiert.
