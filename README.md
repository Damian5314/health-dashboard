# Health Dashboard

Een lokale webapp om je Fitbit-data (stappen, hartslag, slaap, gewicht) op je
laptop te bekijken, zodat je niet voor elk cijfertje je telefoon hoeft te
pakken.

Bestaat uit twee delen:

- **`server/`** — Node/Express backend die de OAuth2-koppeling met Fitbit
  afhandelt en als proxy naar de Fitbit Web API dient.
- **`client/`** — React (Vite) dashboard dat de data toont in kaarten en
  grafieken.

## Werkt de Fitbit API met een via Google Health gekoppeld toestel?

Ja, in de meeste gevallen wel. Ook nu Fitbit-devices (inclusief nieuwere
modellen die via de **Google Health**-app worden beheerd) onder Google
vallen, lopen de metingen nog steeds via je **Fitbit-account** en worden ze
opgeslagen op Fitbit's servers. Die data is bereikbaar via de publieke
[Fitbit Web API](https://dev.fitbit.com/build/reference/web-api/), zolang je:

1. inlogt op [dev.fitbit.com](https://dev.fitbit.com) met hetzelfde account
   (Fitbit-login of gekoppeld Google-account) waarmee je horloge/tracker is
   gekoppeld, en
2. daar zelf een "app" registreert (dit is gratis en kost een paar minuten,
   zie hieronder) om een Client ID en Secret te krijgen.

Wat je moet weten:

- Kies bij het registreren van de app het type **"Personal"**. Dat geeft je
  toegang tot minuut-voor-minuut ("intraday") hartslagdata van je eigen
  account — zonder dat type krijg je alleen dag-samenvattingen.
- Sommige nieuwere/rebranded toestellen slaan detaildata (zoals SpO2 of
  stress) mogelijk primair op in **Google Health Connect** in plaats van in
  Fitbit's systeem. Stappen, hartslag, slaap en gewicht komen bij vrijwel
  alle Fitbit-trackers nog gewoon via de Fitbit Web API binnen — dat is ook
  wat dit dashboard gebruikt.
- Google heeft aangekondigd de Fitbit Web API op termijn te vervangen door
  Health Connect-gebaseerde APIs, maar op dit moment werkt de bestaande
  Fitbit API nog gewoon voor persoonlijk gebruik.

Kortom: als de Google Health-app op je telefoon je stappen/hartslag/slaap
laat zien, staat die data ook in je Fitbit-account en kan dit dashboard erbij.

## 1. Fitbit-app registreren

1. Ga naar <https://dev.fitbit.com/apps/new> en log in met je Fitbit- (of
   gekoppelde Google-)account.
2. Vul het formulier in:
   - **Application Name**: bijv. `Mijn Health Dashboard`
   - **OAuth 2.0 Application Type**: **Personal**
   - **Callback URL**: `http://localhost:3001/auth/callback`
   - Overige velden mogen een placeholder-waarde krijgen (URL van je website
     etc. is niet belangrijk voor persoonlijk gebruik).
3. Na het opslaan zie je een **OAuth 2.0 Client ID** en **Client Secret**.
   Die heb je zo nodig.

## 2. Backend opzetten

```bash
cd server
cp .env.example .env
# vul FITBIT_CLIENT_ID en FITBIT_CLIENT_SECRET in .env in
npm install
npm run dev
```

De server draait nu op `http://localhost:3001`.

## 3. Frontend opzetten

In een nieuwe terminal:

```bash
cd client
cp .env.example .env   # standaardwaarde klopt al voor lokaal gebruik
npm install
npm run dev
```

Open de link die Vite toont (standaard `http://localhost:5173`).

## 4. Koppelen en gebruiken

1. Klik in het dashboard op **"Verbind met Fitbit"**.
2. Log in bij Fitbit en geef toestemming (activiteit, hartslag, slaap,
   gewicht, profiel).
3. Je komt terug in het dashboard met je data. Blader met de pijltjes/datum
   naast de titel door voorgaande dagen.

De tokens worden lokaal opgeslagen in `server/data/tokens.json` (staat in
`.gitignore`) en automatisch ververst zodat je niet steeds opnieuw hoeft in
te loggen.

## Wat je ziet

- Dagoverzicht: stappen, calorieën, afstand, actieve minuten, rust-hartslag,
  slaapduur.
- Hartslag per minuut voor de geselecteerde dag (vereist "Personal"
  app-toegang; zonder intraday-rechten toont deze grafiek een melding).
- Stappen-trend van de laatste 7 dagen.
- Slaapfases (diep / rem / licht / wakker) van de geselecteerde nacht.
- Gewichtstrend van de laatste 30 dagen (alleen zichtbaar als je gewicht
  logt in Fitbit).

## Beperkingen

- Dit is bedoeld voor persoonlijk, lokaal gebruik door één gebruiker — er
  zit geen multi-user login in.
- Fitbit hanteert een limiet van 150 API-requests per uur per gebruiker; bij
  normaal gebruik (dashboard af en toe verversen) kom je daar niet aan.
- Draai de app op je eigen laptop/netwerk; zet hem niet zonder extra
  beveiliging (auth, HTTPS) open op internet, want de Fitbit-tokens geven
  toegang tot je gezondheidsdata.
