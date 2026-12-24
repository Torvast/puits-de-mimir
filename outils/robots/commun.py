"""Ce que les robots partagent : télécharger une source officielle, lire le dictionnaire des prénoms.
Bibliothèque standard seulement. SPDX-License-Identifier: CC-BY-SA-4.0"""
import datetime, io, json, pathlib, re, time, unicodedata, urllib.error, urllib.request, zipfile

RACINE = pathlib.Path(__file__).resolve().parent.parent.parent
DEPOT = 'https://github.com/Torvast/puits-de-mimir'


def telecharge(url):
    """Trois essais ; None si le fichier n'existe pas (le millésime n'est pas encore paru)."""
    for essai in range(3):
        try:
            r = urllib.request.Request(url, headers={'User-Agent': f'puits-de-mimir (+{DEPOT})'})
            with urllib.request.urlopen(r, timeout=180) as f:
                return f.read()
        except urllib.error.HTTPError as e:
            if e.code in (400, 404):
                return None
            if essai == 2:
                raise
        except (urllib.error.URLError, TimeoutError):
            if essai == 2:
                raise
        time.sleep(15 * (essai + 1))


def dernier_millesime(modele):
    """L'INSEE publie en juillet les chiffres de l'année précédente : on prend le plus récent qui existe."""
    an = datetime.date.today().year - 1
    for a in (an, an - 1, an - 2):
        octets = telecharge(modele.format(a=a))
        if octets and octets[:2] == b'PK':
            z = zipfile.ZipFile(io.BytesIO(octets))
            nom = next(n for n in z.namelist() if n.endswith('.csv') and 'metadata' not in n)
            return a, z.read(nom).decode('utf-8-sig').splitlines()
    raise SystemExit("Aucun millésime trouvé : l'INSEE a sans doute changé ses adresses.")


def telecharge_json(url):
    return json.loads(telecharge(url))


def nu(nom):
    """La même clé que dans prenoms.js : minuscules, sans accent ni trait d'union."""
    return re.sub('[^a-z]', '', unicodedata.normalize('NFD', nom.lower()))


def dictionnaire():
    texte = (RACINE / 'prenoms.js').read_text('utf-8')
    lignes = re.search(r'const RACINES = `(.*?)`;', texte, re.S).group(1).split('\n')
    return {nu(n): l.split('|') for l in lignes for n in l.split('|')[4].split(' ')}


def connu(nom, livre):
    """Comme sur la page : le prénom entier, ou un de ses morceaux."""
    return nu(nom) in livre or any(nu(m) in livre for m in re.split(r'[-\s]+', nom) if m)


def nombre(n):
    return f'{n:,}'.replace(',', ' ')
