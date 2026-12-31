/* L'histoire d'un prénom, quand on a pu la suivre de près. Ce fichier dit dans quel livre elle se trouve : histoires-1.js, histoires-2.js… La page ne demande que ce livre-là, et seulement une fois un prénom écrit.
   livres : les prénoms racontés dans chaque livre, dans l'ordre. Un livre approche de 250 Ko : commencer le suivant, et l'ajouter ici, dans LIVRES (index.html), FICHIERS (sw.js) et les README.
   textes, rempli par les livres : la clé du prénom, comme la rend Prenoms.cle ; puis [sources, français, anglais, espagnol], chaque langue en [titre, texte].
   Règles : au moins deux sources sérieuses, vraiment lues ; une légende est dite légende, un doute est dit ; rien sur une personne privée.
   Mode d'emploi : CONTRIBUTING.md. SPDX-License-Identifier: CC-BY-SA-4.0 */
const HISTOIRES = (() => {
  const lex = (n, m) => [m, 'https://lrc.la.utexas.edu/lex/master/' + n], INSEE = ['Insee, fichier des prénoms', 'https://www.insee.fr/fr/statistiques/8595130'];
  const livres = [
    'aveline michael dorinda ludovic rene veronique valerie helene delphine agathe cyril cindy fanny pierre jean sandrine marie audrey raphael elisabeth stephanie frederic nathalie jeanlouis gaspard yannick danielle henri elodie lea',
    'robert brigitte alexandre suzette patrick karine alize gael gaelle louise andre jeanne eric medine'];
  const textes = { __proto__: null };
  const autres = { __proto__: null, avelina: 'aveline', mickael: 'michael', mikael: 'michael', michel: 'michael', miguel: 'michael', renee: 'rene', renato: 'rene', renata: 'rene', veronica: 'veronique', veronika: 'veronique', berenice: 'veronique',
    valeria: 'valerie', helena: 'helene', helen: 'helene', elena: 'helene', delfina: 'delphine', agatha: 'agathe', agata: 'agathe', cyrille: 'cyril', cirilo: 'cyril',
    cynthia: 'cindy', cinthia: 'cindy', cyndie: 'cindy', sindy: 'cindy',
    fany: 'fanny',
    peter: 'pierre', pedro: 'pierre', pietro: 'pierre', piotr: 'pierre', pierrick: 'pierre', pierrot: 'pierre',
    john: 'jean', juan: 'jean', giovanni: 'jean', ivan: 'jean', jehan: 'jean', yann: 'jean', ian: 'jean',
    sandra: 'sandrine', sandrina: 'sandrine',
    maria: 'marie', mary: 'marie', myriam: 'marie', miriam: 'marie', maryam: 'marie',
    rafael: 'raphael', raffaele: 'raphael', raphaelle: 'raphael', rafaela: 'raphael',
    elizabeth: 'elisabeth', elisabetta: 'elisabeth',
    stefanie: 'stephanie', stephany: 'stephanie', stephania: 'stephanie', stefania: 'stephanie', estefania: 'stephanie', frederi: 'frederic', federico: 'frederic', frederick: 'frederic', friedrich: 'frederic', frederik: 'frederic',
    natalie: 'nathalie', natalia: 'nathalie', nathaly: 'nathalie', gaspar: 'gaspard', casper: 'gaspard', kasper: 'gaspard',
    yannic: 'yannick', yannig: 'yannick', yannik: 'yannick', yanick: 'yannick',
    daniel: 'danielle', daniele: 'danielle', daniela: 'danielle', daniella: 'danielle',
    henry: 'henri', harry: 'henri', henriette: 'henri', henrik: 'henri', heinrich: 'henri', enrico: 'henri', enrique: 'henri',
    alodie: 'elodie', alodia: 'elodie', elodia: 'elodie', elody: 'elodie',
    leah: 'lea', lia: 'lea', leia: 'lea',
    roberto: 'robert', roberte: 'robert', roberta: 'robert', rupert: 'robert', robin: 'robert', bob: 'robert', bobby: 'robert',
    bridget: 'brigitte', brigida: 'brigitte', birgit: 'brigitte', birgitta: 'brigitte', brigit: 'brigitte', brigid: 'brigitte', brigitta: 'brigitte',
    alexander: 'alexandre', alejandro: 'alexandre', alessandro: 'alexandre', sandro: 'alexandre', sacha: 'alexandre', sasha: 'alexandre', iskander: 'alexandre', alex: 'alexandre', alexandra: 'alexandre', alejandra: 'alexandre', alessandra: 'alexandre', alexandru: 'alexandre',
    suzanne: 'suzette', susanne: 'suzette', susana: 'suzette', susan: 'suzette', suzie: 'suzette', suzy: 'suzette', susie: 'suzette', suzon: 'suzette', suzanna: 'suzette', susanna: 'suzette',
    patrice: 'patrick', patricia: 'patrick', patricio: 'patrick', patrizia: 'patrick',
    karin: 'karine', carine: 'karine', karina: 'karine', carina: 'karine',
    alizee: 'alize', alizea: 'alize',
    gaella: 'gaelle',
    louisa: 'louise', luisa: 'louise', louisette: 'louise', louison: 'louise', louisiane: 'louise',
    andrea: 'andre', andreas: 'andre', andree: 'andre', andrew: 'andre', andres: 'andre', andrei: 'andre',
    jehanne: 'jeanne', joan: 'jeanne', joana: 'jeanne', johanna: 'jeanne', juana: 'jeanne', giovanna: 'jeanne', jeannette: 'jeanne', jeannine: 'jeanne', janine: 'jeanne', jane: 'jeanne',
    erik: 'eric', erick: 'eric', erika: 'eric', erica: 'eric',
    medina: 'medine' };
  const vrai = cle => autres[cle] || cle;
  return { lex, INSEE, livres, textes, autres, livre: cle => livres.findIndex(l => l.split(' ').includes(vrai(cle))), de: cle => textes[vrai(cle)] || null };
})();
if (typeof module !== 'undefined') module.exports = HISTOIRES;
