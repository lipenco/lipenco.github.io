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
- W artworks.js zmień image, title, year, medium, dimensions, description. Nadaj każdej pracy unikalne id. selected: true wyświetla w portfolio, available: true włącza możliwość zapytania o pracę. placeholder: false usuwa etykietę przykładu. details: ["assets/detail.jpg"] dodaje zdjęcia detali.
- Ustaw heroImage na główny obraz, email na prawdziwy adres pracowni.
- W index.html zmień zdjęcie pracowni, tekst About i CV. Przykładowe informacje i tytuły nie są zweryfikowanymi danymi o pracach.
- Formularz wysyła zapytania przez Worker i Resend. Po wyczyszczeniu contactEndpoint wraca do trybu mailto. Studio notes to prośba o kontakt.
- Przed publikacją uzupełnij dane kontaktowe, usuń wszystkie przykłady, zweryfikuj tekst i dodaj wymagane informacje prawne odpowiednie do faktycznej działalności.

## Powiadomienia o wizytach

1. W katalogu worker wykonaj npx wrangler deploy, używając konta Cloudflare, na którym działa lipenco-contact. Istniejący sekret RESEND_API_KEY zostaje w Cloudflare.
2. Po wdrożeniu opublikuj zmiany strony na GitHub Pages. Skrypt visits.js wywołuje visitEndpoint z artworks.js, gdy strona staje się widoczna po załadowaniu.
3. Na swoim komputerze otwórz https://lipen.co/?visit-notifications=off w używanym profilu przeglądarki. Ustawienie dotyczy tej przeglądarki i tej domeny. Adres z visit-notifications=on je usuwa.

Wiadomość zawiera czas UTC, stronę i sekcję, przybliżoną lokalizację, strefę czasową sieci, przeglądarkę, platformę, język i domenę odsyłającą. Worker trzyma liczniki wysyłek bez historii wizyt. Budżet powiadomień wynosi 75 rezerwacji dziennie i 2250 miesięcznie według UTC, żeby zostawić część limitu Resend na formularz kontaktowy. Obowiązuje też limit sześciu żądań w ciągu minuty z jednego adresu IP w danej lokalizacji Cloudflare.
