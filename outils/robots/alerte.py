"""Quand un robot tombe en panne, il est relancé une fois. S'il échoue encore, un ticket s'ouvre au nom de Torvast, donc un courriel de GitHub. Il se referme seul au passage suivant réussi.
Usage, à la fin d'un robot : RESULTAT="success failure" python3 outils/robots/alerte.py essais.yml
Le principe vient de Le ciel de Narbonne (© 2026 Torvast, licence MIT). SPDX-License-Identifier: CC-BY-SA-4.0"""
import datetime, json, os, subprocess, sys

DEPOT = os.environ.get('GITHUB_REPOSITORY', 'Torvast/puits-de-mimir')
MAITRE = DEPOT.split('/')[0]
# fichier : nom, jours sans démarrage automatique avant de s'inquiéter (0 : il ne démarre pas à heure fixe)
ROBOTS = {
    'gardien.yml': ('Gardien du puits', 1.1),
    'essais.yml': ("Banc d'essai", 9),
    'lisezmoi.yml': ('README et crédits', 9),
    'robot-communes.yml': ('Robot des communes', 9),
    'robot-prenoms.yml': ('Robot des prénoms', 9),
    'robot-accueil.yml': ("Robot d'accueil", 0),
}
refus = []


def note(t):
    print(t, flush=True)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(f'- {t}\n')


def gh(*a):
    """Une demande à GitHub ; None s'il refuse, sans arrêter le contrôle."""
    r = subprocess.run(['gh', 'api', *a], capture_output=True, text=True)
    if r.returncode:
        refus.append(a[0])
        print(f'::warning::GitHub a refusé {" ".join(a[:3])[:120]} : {r.stderr.strip()[:160]}')
        return None
    return r.stdout.strip()


def jours(t):
    return (datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))).total_seconds() / 86400


def ouvert(titre):
    r = gh(f'repos/{DEPOT}/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100', '--jq', '[.[]|{number,title,updated_at}]')
    return next((t for t in json.loads(r or '[]') if t['title'] == titre), None)


def ticket(titre, texte):
    """Ouvre le ticket, ou le rappelle une fois par jour tant que la panne dure. False si GitHub refuse."""
    t = ouvert(titre)
    if t and jours(t['updated_at']) < 1:
        note(f'Ticket {t["number"]} déjà ouvert : {titre}.')
        return True
    if t:
        ok = gh(f'repos/{DEPOT}/issues/{t["number"]}/comments', '-f', f'body=@{MAITRE}, cela dure encore.\n\n{texte}', '--silent')
    else:
        ok = gh(f'repos/{DEPOT}/issues', '-f', f'title={titre}', '-f', f'body=@{MAITRE}, {texte}', '-f', f'assignees[]={MAITRE}', '--silent')
    note(('Alerte envoyée : ' if ok is not None else 'Alerte refusée par GitHub : ') + titre + '.')
    return ok is not None


def fermer(titre, texte='Tout remarche : ce ticket se ferme seul.'):
    t = ouvert(titre)
    if t:
        gh(f'repos/{DEPOT}/issues/{t["number"]}/comments', '-f', f'body={texte}', '--silent')
        gh('-X', 'PATCH', f'repos/{DEPOT}/issues/{t["number"]}', '-f', 'state=closed', '--silent')
        note(f'Ticket {t["number"]} refermé.')


def relance(fichier):
    """Première panne : le robot repart une fois, sans déranger personne. False si le passage d'avant avait déjà échoué, ou si GitHub refuse."""
    base = f'repos/{DEPOT}/actions/workflows/{fichier}'
    avant = gh(f'{base}/runs?branch=main&status=completed&per_page=20', '--jq', '[.workflow_runs[]|select(.event!="pull_request" and .conclusion!="skipped" and .conclusion!="cancelled")][0].conclusion // "aucun"')
    return avant == 'success' and gh(f'{base}/dispatches', '-f', 'ref=main', '--silent') is not None


if __name__ == '__main__':
    nom, resultats = ROBOTS[sys.argv[1]][0], os.environ.get('RESULTAT', '').split()
    titre = f'Robot en panne : {nom}'
    if resultats and all(r in ('success', 'skipped') for r in resultats):
        note(f'{nom} : tout va bien.')
        fermer(titre)
    elif relance(sys.argv[1]):
        note(f'{nom} : premier échec, relancé. Un ticket ne s\'ouvrira que s\'il échoue encore.')
    elif not ticket(titre, f'« {nom} » a trouvé un défaut, ou n\'a pas pu finir, deux fois de suite. Le détail : https://github.com/{DEPOT}/actions/runs/{os.environ.get("GITHUB_RUN_ID", "")}\n\nLa page en ligne garde sa dernière bonne version. Ce ticket se fermera seul au prochain passage réussi.'):
        sys.exit("L'alerte n'est pas partie : ce passage échoue exprès, pour que GitHub envoie son courriel d'échec.")
