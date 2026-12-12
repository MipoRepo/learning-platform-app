# Knowvera app — projektin säännöt

## Generoidut dokumentit ja .gitignore

- Aina kun tehdään suunnitelmadokumentointia tai muita generoituja dokumenttitiedostoja (esim. PDF-raportit, yhteenvedot ja vertailudokumentit), kysy käyttäjältä erikseen: "Lisätäänkö tämä tiedosto .gitignoreen?"
- Jos käyttäjä vastaa kyllä: lisää tiedoston nimi .gitignoreen, varmista `git check-ignore`-tulosteella ja commit+pushaa korkeintaan .gitignore-muutos. Dokumenttitiedostoa itseään ei commitoiteta ellei käyttäjä erikseen niin sano.
- Jos käyttäjä vastaa ei: jätä tiedosto untracked-tilaan ja kerro se.
