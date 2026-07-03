# TODO — vor der echten Kunden-Schaltung

Die Website ist live, aber vor einer echten Weiterempfehlung an den Kunden
sollten diese Punkte noch geklärt werden:

## Terminsystem & Admin (NEU – funktioniert live)
- **Buchung**: Startseite → „Termin buchen" (3-Schritt-Assistent). Bestätigung
  per E-Mail an den Kunden, Benachrichtigung an den Chef
  (Seyyidsahin2828@gmail.com). E-Mails getestet ✅ (Resend, Absender
  `termin@lamagia.numaradesign.com`).
- **Admin-Panel**: `/admin` · Login **Admin123** / Passwort **123Admin**.
  Termine sehen, „Erledigt", „Absagen" (Kunde bekommt Absage-Mail), „Löschen".
- **Konfig/Secrets** liegen im privaten Netlify-Blobs-Store (nicht im Repo),
  gesetzt über `POST /api/admin-config`. Zum Ändern (z. B. neuer Resend-Key,
  neues Passwort) denselben Endpoint mit `{user,pass,config:{…}}` aufrufen.
- Hinweis: Manuelle Netlify-CLI-Deploys injizieren KEINE Site-Env-Vars in die
  Functions – deshalb der Blobs-Config-Weg. Bei Bedarf später Git-CD einrichten.

## Pflicht (rechtlich)
- [ ] **Impressum** ergänzen (§5 DDG): vollständiger Name, Anschrift,
      Telefon, ggf. USt-IdNr., Verantwortlicher. Aktuell steht im Footer nur
      „Impressum & Datenschutz auf Anfrage".
- [ ] **Datenschutzerklärung** ergänzen (DSGVO). Aktuell werden keine Cookies
      oder Tracker geladen; Google Maps wird nur per Link geöffnet, nicht
      eingebettet — daher datensparsam.

## Inhalte prüfen / ergänzen
- [ ] **Echte Fotos** vom Salon einbauen (aktuell lizenzfreie
      Stock-Barbershop-Bilder in `public/images/`). Google-Fotos ließen sich
      per Scraper nicht ziehen.
- [ ] **Preise** – bewusst NICHT erfunden. Bei Bedarf echte Preisliste
      ergänzen (siehe Abschnitt „Leistungen").
- [ ] **Telefonnummer** verifizieren: 07231 9384821 (aus dem Branchen-Eintrag).
- [ ] **E-Mail** ergänzen, falls gewünscht (die aus dem Verzeichnis stammende
      Adresse war generisch und wurde bewusst weggelassen).
- [ ] **Öffnungszeiten** final bestätigen (aktuell Mo–Sa 10–20 Uhr, So zu).
- [ ] **Bewertungen** – Zitate sind sinngemäß aus echten Google-Rezensionen
      formuliert; ggf. durch echte Original-Zitate ersetzen.

## Optional
- [ ] Eigene Domain verbinden (Netlify → Domain settings).
- [ ] Online-Terminbuchung, falls gewünscht (aktuell bewusst Walk-in / Telefon).
- [ ] `og:image` durch ein echtes Salon-Foto ersetzen.

## Datenquelle
- Basis: Branchen-Eintrag barber.de.ivof.com + Google-Maps-Eintrag.
- Name: Friseursalon Image – Inh. Gökkan Baskas, Christophallee 4, 75177 Pforzheim.
