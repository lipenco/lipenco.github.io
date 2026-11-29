# Magdalena Lipińska — Gallery + private sales

## Podgląd
Rozpakuj ZIP i otwórz index.html w przeglądarce. Strona nie wymaga npm, serwera ani zewnętrznych bibliotek. 

## Publikacja
1. Zrób kopię dotychczasowego repozytorium (np. osobna gałąź backup).
2. W repozytorium lipenco/lipenco.github.io na master umieść zawartość tego folderu, nie sam folder. Nie usuwaj istniejącego CNAME, jeśli używasz własnej domeny. Sprawdź konflikty ze starymi plikami.
3. W Settings → Pages wybierz Deploy from a branch, master, / (root), jeśli nie jest to już ustawione.
4. Po zakończeniu wdrożenia sprawdź https://lipenco.github.io/ lub swoją domenę.

## Edycja
- W assets/ umieść JPG/WebP obrazów (najlepiej ok. 1600–2200 px dłuższy bok).
- W artworks.js zmień image, title, year, medium, dimensions, description. Nadaj każdej pracy unikalne id. selected: true wyświetla w portfolio, available: true w sekcji sprzedaży. placeholder: false usuwa etykietę przykładu. details: ["assets/detail.jpg"] dodaje zdjęcia detali.
- Ustaw heroImage na główny obraz, email na prawdziwy adres pracowni.
- W index.html zmień zdjęcie pracowni, tekst About i CV. Przykładowe informacje i tytuły nie są zweryfikowanymi danymi o pracach.
- Formularz działa przez mailto, nie wysyła wiadomości samodzielnie. Bez skonfigurowanego adresu pokazuje komunikat demo. Studio notes to prośba o kontakt, nie system newslettera. Nie ma checkoutu, analityki ani przechowywania danych.
- Przed publikacją uzupełnij dane kontaktowe, usuń wszystkie przykłady, zweryfikuj tekst i dodaj wymagane informacje prawne odpowiednie do faktycznej działalności.
