/* Les prénoms : sens et écriture en runes. Rien n'est envoyé nulle part, tout se cherche dans cette page.
   Un dictionnaire écrit pour ce projet, une racine par ligne : origine|français|anglais|espagnol|prénoms.
   « ? » devant l'origine : les spécialistes ne sont pas d'accord, ou l'explication est traditionnelle.
   © 2026 Torvast. SPDX-License-Identifier: CC-BY-SA-4.0 */
{
const RACINES = `he|Qui est comme Dieu ?|Who is like God?|¿Quién como Dios?|michel mickael mikael michael michaela michele michelle micheline miguel mike mitchell micaela mikel mihai micah mickaelle
he|Dieu a guéri|God has healed|Dios ha sanado|raphael rafael raphaelle rafaela raffaele raffaella
he|Dieu est ma force|God is my strength|Dios es mi fuerza|gabriel gabrielle gabriela gabriele gabriella gaby djibril jibril
he|Dieu est mon juge|God is my judge|Dios es mi juez|daniel danielle daniela daniele dany danny daniella
he|Dieu fait grâce|God is gracious|Dios es misericordioso|jean jeanne jehanne joan juan juana john johan johanna jeannine janine jeanine jeannette ivan yvan ioan giovanni giovanna gianni gianna sean shawn ian yann yannick yannis yanis ianis joanna joana joanne jane janet jan jana hans yohan yohann yoann yoan johann johanne evan juanita jack joao ivana yahya johnny jonny yohanna jeannie
he|Grâce|Grace|Gracia|anne anna ana annie anita annette hannah hanna anouk anais annick anya ania ninon anouchka annaig hana
he|Dieu ajoutera|God will add|Dios añadirá|joseph josephe josephine jose josefa josiane giuseppe josette youssef yousef yusuf josie joey giuseppina josepha
he|Celui qui tient le talon, qui supplante|He who holds the heel, who supplants|El que sujeta el talón, el que suplanta|jacques jacqueline jacob james jaime jacobo iago yago jake jacky jacquie yacoub jacquelin jimmy jim
he|Venu de Santiago, saint Jacques|From Santiago, Saint James|De Santiago, el apóstol|santiago tiago thiago
he|Dieu sauve|God saves|Dios salva|josue joshua jesus josh issa aissa
he|Bien-aimé|Beloved|Amado|david davide davy davina daoud daouda dave
he|L'homme, fait de terre|Man, made of earth|El hombre, hecho de tierra|adam adama adem
he|Vivante|Living|Viviente|eve eva ewa evita awa
he|Père d'une multitude|Father of many|Padre de muchos|abraham ibrahim brahim ibrahima
he|Il rira|He will laugh|Él reirá|isaac isaak ishaq
he|Princesse|Princess|Princesa|sarah sara sarra sally
?he|Lier, attacher|To bind, to join|Unir, atar|rebecca rebekah rebeca becky
he|Brebis|Ewe|Oveja|rachel raquel rachele rachelle
?he|Lasse, ou génisse|Weary, or wild cow|Cansada, o novilla|lea leah
?he|Amie, compagne|Friend, companion|Amiga, compañera|ruth
?pe|Étoile|Star|Estrella|esther ester
?he|Goutte de mer, rebelle ou aimée : les savants hésitent|Drop of the sea, rebel or beloved: scholars disagree|Gota de mar, rebelde o amada: los sabios dudan|marie maria mary myriam miriam mariam maryam meriem meryem mariette marion manon maryse marielle molly marisa marilou marise mia mya maryline marilyn mariama
he|Marie et Anne réunies|Mary and Anne together|María y Ana juntas|marianne mariana marian marianna
he|Dieu est mon serment|God is my oath|Dios es mi juramento|elisabeth elizabeth elise elisa elsa lise lisa isabelle isabel isabella babette betty bettina lisette lisbeth eliza beth elyse lison ysabel isabela liz ilse elisabetta
he|Mon Dieu est Yahvé|My God is Yahweh|Mi Dios es Yahvé|elie elias eliott elliot elliott eliot ilyes ilyas elijah elia elya ilias iliès
he|Dieu est avec nous|God is with us|Dios está con nosotros|emmanuel emmanuelle manuel manuela emanuel emanuele manu manolo emanuela
?he|Son nom est Dieu, ou Dieu a entendu|His name is God, or God has heard|Su nombre es Dios, o Dios ha oído|samuel samuele sam samuelle
he|Il a entendu|He has heard|Él ha oído|simon simone simeon simona
arm|Jumeau|Twin|Gemelo|thomas tom tomas tommy thomasine tommaso
he|Don de Dieu|Gift of God|Regalo de Dios|matthieu mathieu mathis matteo mateo matthias mathias matheo matt matthew mathys mattia matias matheo mahe nathanael nathaniel natanael
he|Il a donné|He has given|Él ha dado|nathan
he|Dieu a donné|God has given|Dios ha dado|jonathan jonathane johnathan
he|Fils de la main droite|Son of the right hand|Hijo de la mano derecha|benjamin benjamine ben benjy
he|Repos|Rest|Descanso|noe noah
?he|Repos comme Noé, ou mouvement|Rest, like Noah, or movement|Descanso, como Noé, o movimiento|noa
?he|Sens perdu, peut-être haute montagne|Meaning lost, perhaps high mountain|Sentido perdido, quizá montaña alta|aaron aron haroun
?he|Tiré des eaux, selon la Bible|Drawn from the water, according to the Bible|Sacado de las aguas, según la Biblia|moise moussa moshe moses moises
he|Paix|Peace|Paz|salomon solomon souleymane slimane salome sulayman soulayman
he|Solide, constant|Firm, steadfast|Firme, constante|ethan etan eytan
he|Yahvé est Dieu|Yahweh is God|Yahvé es Dios|joel joelle joella
he|Yahvé élève|Yahweh exalts|Yahvé eleva|jeremie jeremy jeremias jeremiah
he|Femme de Judée|Woman of Judea|Mujer de Judea|judith judy
he|Louange|Praise|Alabanza|jude juda judas
he|Attaché, uni|Joined, attached|Unido|levi levy
he|Délices|Delight|Delicia|eden
he|Yahvé est bon|Yahweh is good|Yahvé es bueno|tobias tobie toby
he|Lys|Lily|Lirio|suzanne susanne susana susan suzie suzette suzy susie suzanna suzon
he|Palmier dattier|Date palm|Palmera datilera|tamara tamar
he|Abeille|Bee|Abeja|deborah debora debbie
he|Agréable, douce|Pleasant|Agradable|noemie naomi noemi noemy naomie
he|Douceur|Pleasantness|Dulzura|noam
he|Chèvre des montagnes|Mountain goat|Cabra montés|yael yaelle
he|De Magdala, un village de Galilée|From Magdala, a village in Galilee|De Magdala, un pueblo de Galilea|madeleine magdalena madeline magda madelaine magdalene
he|Marie-Madeleine en un mot|Mary Magdalene in one word|María Magdalena en una palabra|marlene marlena
?gr|Souvent la fin d'Hélène ou de Madeleine|Often the end of Helena or Magdalena|A menudo el final de Elena o Magdalena|lena lenaic
arm|Maîtresse de maison|Lady of the house|Señora de la casa|marthe marta martha
arm|Fils de Tolmaï|Son of Talmai|Hijo de Tolmay|barthelemy bartholome bart bartolome bartolomeo
arm|Fils de la consolation|Son of consolation|Hijo del consuelo|barnabe barnaby bernabe
he|Dieu entend|God hears|Dios oye|ismael ismail ishmael
he|Lion de Dieu|Lion of God|León de Dios|ariel arielle
he|Yahvé s'est souvenu|Yahweh has remembered|Yahvé se ha acordado|zacharie zachary zakaria zack zacarias zakarya
?pe|Gardien du trésor|Keeper of the treasure|Guardián del tesoro|gaspard jasper gaspar kasper casper
?he|Celle qui regarde ; un nom employé par Shakespeare|She who looks; a name used by Shakespeare|La que mira; un nombre usado por Shakespeare|jessica
he|Le fleuve qui descend, le Jourdain|The river that flows down, the Jordan|El río que desciende, el Jordán|jordan jordane jordana
he|Colombe|Dove|Paloma|jonas younes jonah yunus younous yona
he|Mon père est paix, d'Absalon|My father is peace, from Absalom|Mi padre es paz, de Absalón|axel axelle aksel
he|Mont Carmel, le verger de Dieu|Mount Carmel, God's orchard|Monte Carmelo, el huerto de Dios|carmen carmel carmela carmelo
?he|Élevé, ascension|High, ascent|Elevado, ascenso|eli ely
he|Souffle, ce qui passe|Breath, what passes|Aliento, lo que pasa|abel
gr|Homme, courage|Man, courage|Hombre, valentía|andre andrea andreas andree andrew andres andy andrei andreea drew
gr|Défenseur des hommes|Defender of men|Defensor de los hombres|alexandre alexandra alexander alejandro alejandra alex sandra sandrine sandro alessandro alessandra sacha sasha alec alexandrine alexane sandie sandy sandrina alexandru iskander
gr|Celui qui défend|He who defends|El que defiende|alexis alexia alexei alessio alessia alexie
gr|Qui aime les chevaux|Lover of horses|Amante de los caballos|philippe philippine felipe philip phil filippo phillip filipe filipa
gr|Victoire du peuple|Victory of the people|Victoria del pueblo|nicolas nicole nicola nicholas nikolas colette colin nicolette nick coline niels nils klaus nico nicoletta nikolai
gr|Invincible|Unconquered|Invencible|nikita
gr|Travailleur de la terre|Worker of the earth|Trabajador de la tierra|georges georgette george jorge jordi georgina yuri iouri georgia giorgia giorgio joris georgine
gr|Celui qui porte le Christ|He who carries Christ|El que lleva a Cristo|christophe christopher cristobal chris kristof cristoforo
gr|Disciple du Christ|Follower of Christ|Discípulo de Cristo|christian christiane christine christina cristina christelle cristian cristiano christel kristen kirsten christiana kristel krystel christele
gr|Consacré à Dionysos|Devoted to Dionysus|Consagrado a Dioniso|denis denise dennis dionisio denys
gr|Couronne|Crown|Corona|etienne stephane stephanie stephen steven steve esteban estefania stefan stefano stefania steeve stephan stefanie fanny stevie
gr|Don de Dieu|Gift of God|Regalo de Dios|theodore theodora theo teo teodoro fedor dorothee dorothea dorothy theodor dora theodoros
gr|Qui honore Dieu|Honouring God|Que honra a Dios|timothee timothy tim timothe timoteo
gr|Honoré, estimé|Honoured|Honrado, estimado|timeo
?gr|Éclat, torche|Brightness, torch|Brillo, antorcha|helene helena elena ellen helen ilona elaine yelena eleni nelly nell elina helaine nelli
?gr|Pure, selon la tradition|Pure, according to tradition|Pura, según la tradición|catherine katherine kathleen karine karen caterina catalina katia cathy kate katarina ekaterina caitlin kathy katell katy carine katie katrin karin catarina kaitlyn katja katrina
gr|Paix|Peace|Paz|irene irena irina
gr|Sagesse|Wisdom|Sabiduría|sophie sofia sophia sonia sofie sonja sonya
gr|Vie|Life|Vida|zoe zoey
gr|Jeune pousse verte|Young green shoot|Brote verde|chloe cloe
gr|Laurier|Laurel|Laurel|daphne dafne
gr|Brillante|Bright|Brillante|phoebe
gr|Arc-en-ciel|Rainbow|Arcoíris|iris
gr|Bonne|Good|Buena|agathe agata agatha
gr|Pure, chaste|Pure, chaste|Pura, casta|agnes ines agnese agnieszka inez
gr|Perle|Pearl|Perla|marguerite margaret margaux margot margarita marjorie greta rita maggie peggy megan margo gretel meghan marguerita margherita
?oc|Forme provençale de Madeleine, ou de Marguerite selon les auteurs|Provençal form of Magdalene, or of Margaret, depending on the author|Forma provenzal de Magdalena, o de Margarita según los autores|magali magalie
gr|Sombre, noire|Dark, black|Oscura, negra|melanie melania melany
gr|Abeille|Bee|Abeja|melissa melisse melina
gr|Chant|Song|Canto|melodie melody elodia
gr|Immortel|Immortal|Inmortal|ambroise ambrose ambrosio
gr|Résurrection|Resurrection|Resurrección|anastasia anastasie anastasya
gr|Messager|Messenger|Mensajero|ange angele angela angelique angelina angelo angel angie angeline angelica anjelica
?gr|Très sainte|Most holy|Muy santa|ariane ariana arianna ariadna ariadne arianne
gr|Roi|King|Rey|basile vassili basil basilio
gr|Seigneurial|Lordly|Señorial|cyril cyrille cyrielle kiril cyrill cirilo
?gr|Dompteur|Tamer|Domador|damien damian damiano damiana
gr|Voué à Déméter, déesse des moissons|Devoted to Demeter, goddess of the harvest|Consagrado a Deméter, diosa de las cosechas|dimitri dmitri demetrio demetrius
?gr|La prophétesse de Troie ; sens discuté|The prophetess of Troy; meaning debated|La profetisa de Troya; sentido discutido|cassandre cassandra
gr|Jeune fille|Maiden|Doncella|corinne corine corinna cora
gr|De Delphes, la ville de l'oracle|From Delphi, city of the oracle|De Delfos, la ciudad del oráculo|delphine delfina delphin
gr|Bien né|Well born|Bien nacido|eugene eugenie eugenia eugenio
gr|Qui parle bien|Well-spoken|Que habla bien|eulalie eulalia
gr|Le jeune chevreau, ou l'égide|The young goat, or the aegis|El cabrito, o la égida|gilles giles gil
gr|Éveillé, vigilant|Awake, watchful|Despierto, vigilante|gregoire gregory gregorio greg grigori
gr|Qui tient bon|Holding fast|El que resiste|hector ettore
gr|Qui libère les chevaux|Who frees the horses|El que libera los caballos|hippolyte hipolito
gr|Nom sacré|Sacred name|Nombre sagrado|jerome jeronimo geronimo gerome
gr|Guérisseur|Healer|Sanador|jason
gr|Homme-lion|Lion-man|Hombre león|leandre leandro leander
gr|Venue de Lydie, en Asie Mineure|From Lydia, in Asia Minor|De Lidia, en Asia Menor|lydie lydia lidia
?gr|Petite mère ; aussi le nom d'une des Pléiades|Little mother; also one of the Pleiades|Madrecita; también una de las Pléyades|maia maya maja
?gr|Tisserande|Weaver|Tejedora|penelope
gr|Pierre, rocher|Stone, rock|Piedra, roca|pierre peter pedro pierrette petra perrine pietro pierrick piotr pete pierric perrin
gr|Vénérable|Venerable|Venerable|sebastien sebastian sebastienne bastien sebastiano bastian bastienne sebastiana
gr|Ami de Dieu|Friend of God|Amigo de Dios|theophile teofilo
gr|Déesse, ou la fin de Dorothée|Goddess, or the end of Dorothea|Diosa, o el final de Dorotea|thea tea
gr|Florissante, une des neuf Muses|Flourishing, one of the nine Muses|Floreciente, una de las nueve Musas|thalia
gr|Épiphanie, apparition|Epiphany, appearance|Epifanía, aparición|tiphaine tiffany tifany typhaine tiphanie
gr|Nouveau|New|Nuevo|neo
gr|Bonne nouvelle|Good news|Buena noticia|evangeline evangelina
gr|Aide, secours|Help|Ayuda|ophelie ophelia ofelia
gr|De l'Olympe, montagne des dieux|From Olympus, mountain of the gods|Del Olimpo, monte de los dioses|olympe olympia olimpia
gr|Prophétesse|Prophetess|Profetisa|sibylle sybille sybil sibylla
gr|Qui porte la victoire|Bringer of victory|La que trae la victoria|berenice
gr|Ordre, univers|Order, universe|Orden, universo|come cosme cosimo cosima
gr|Le Soleil|The Sun|El Sol|elio helio helios
gr|Étrangère|Foreign woman|Extranjera|barbara barbe
?gr|Moisson, ou l'île de Théra|Harvest, or the island of Thera|Cosecha, o la isla de Thera|therese teresa theresa tess tessa teresita
gr|Du mont Cynthe, où naquit Artémis|From Mount Cynthus, birthplace of Artemis|Del monte Cinto, donde nació Artemisa|cynthia cindy cinthia
?gr|Le héros de l'Iliade ; sens discuté|The hero of the Iliad; meaning debated|El héroe de la Ilíada; sentido discutido|achille aquiles achilles
?gr|Le voyageur de l'Odyssée ; sens discuté|The traveller of the Odyssey; meaning debated|El viajero de la Odisea; sentido discutido|ulysse ulises ulysses
gr|Aimée, amie du chant|Loved, friend of song|Amada, amiga del canto|philomene filomena
gr|La Lune|The Moon|La Luna|selene selena
la|De Lucanie, région d'Italie ; souvent rapproché de la lumière|From Lucania, in Italy; often linked to light|De Lucania, en Italia; a menudo ligado a la luz|luc lucas luka louka luca lukas luke lukasz
la|Consacré à Mars|Devoted to Mars|Consagrado a Marte|marc marcus marco marcos mark marek marcel marcelle marcelo marceline marcello marcelin marcellin martin martine martina martial marceau marcia marzia
la|De la famille romaine des Iulii|Of the Roman family of the Iulii|De la familia romana de los Julios|jules julie julia julien julienne juliette julio julian juliana giulia giulio julius juliet giuliano juliane jullian giulietta julieta
la|Lumière|Light|Luz|lucie lucia lucien lucienne lucy lucile lucille luciana luciano lucinda luce lucio luz lucila lucette
la|Claire, illustre|Bright, famous|Clara, ilustre|claire clara clarisse chiara clair clarissa clarice
la|De la famille romaine des Claudii ; le mot voulait dire boiteux|Of the Roman family of the Claudii; the word meant lame|De la familia romana de los Claudios; la palabra significaba cojo|claude claudine claudia claudie claudette claudio claudius
la|Petit, humble|Small, humble|Pequeño, humilde|paul paule pauline paulette pablo paolo paola paula pavel paulo polina pol paulin paulina pau
la|Couronné de laurier|Crowned with laurel|Coronado de laurel|laurent laurence lorenzo laura laure laurie lauren laurene laury lauryn lawrence laurine loris lars lorette lorie laurette laureline laurane laurena laurianne lauriane
la|Vainqueur|Victor, conqueror|Vencedor|vincent vincente vicente vincenzo vince victor victoire victoria victorine victorien vittorio vittoria vicky viktor viktoria
la|Fort, en bonne santé|Strong, healthy|Fuerte, sano|valerie valeria valery valerian valentin valentine valentina valentino valeriane valerio valere
la|En fleur|In bloom|En flor|florence florent florian florentin florentine floriane flore flora florine florie fleur flor
la|Blond, doré|Golden-haired|Rubio, dorado|flavie flavien flavia flavio flavienne
la|De la famille romaine des Fabii|Of the Roman family of the Fabii|De la familia romana de los Fabios|fabien fabienne fabio fabian fabiola fabiana
la|Artisan|Craftsman|Artesano|fabrice fabrizio fabricio
la|Du Seigneur, du dimanche|Of the Lord, of Sunday|Del Señor, del domingo|dominique dominic domingo domenico dominik dominica
la|Béni|Blessed|Bendito|benoit benoite benedict benedicte benito benedetta benedetto benedikt
la|De la famille romaine des Caecilii ; le mot voulait dire aveugle|Of the Roman family of the Caecilii; the word meant blind|De la familia romana de los Cecilios; la palabra significaba ciego|cecile cecilia cecily cecilie
la|Céleste|Heavenly|Celeste|celine celeste celestine celestin celia celina
la|De la famille romaine des Aemilii|Of the Roman family of the Aemilii|De la familia romana de los Emilios|emilie emilien emile emilio emilia emily emiliano emilienne
la|Doré comme l'or|Golden|Dorado como el oro|aurelie aurelien aurelia aurele aurelio oriane orianne
la|Aube|Dawn|Alba|aurore aurora
la|Aube|Dawn|Amanecer|alba
?la|De la famille romaine des Antonii ; sens perdu|Of the Roman family of the Antonii; meaning lost|De la familia romana de los Antonios; sentido perdido|antoine antoinette anthony antonio antonia antonin anton tony antony antonella antonina antonino titouan toni
la|Vénérable|Venerable|Venerable|auguste augustin augustine austin agustin august augusto augusta
la|D'Hadria, qui a donné son nom à l'Adriatique|From Hadria, which gave the Adriatic its name|De Hadria, que dio nombre al Adriático|adrien adrienne adrian adriana adriano adriane hadrien
la|Celle qui rend heureux|She who brings happiness|La que hace feliz|beatrice beatriz beatrix bea
la|Qui bégaie|One who stammers|El que tartamudea|blaise blas
?la|Jeune servant des cérémonies|Young attendant at ceremonies|Joven servidor de las ceremonias|camille camila camilla camilo camilia
la|Doux, bienveillant|Gentle, merciful|Dulce, clemente|clement clemence clementine clemente
la|Constant, fidèle|Steadfast|Constante, fiel|constance constant constantin constantine constanza konstantin
la|Désiré|Desired|Deseado|desire desiree didier desiderio
la|Divine, lumineuse|Divine, shining|Divina, luminosa|diane diana dianne
la|Étoile|Star|Estrella|estelle stella estella estel estela estrella
la|Heureux|Happy|Feliz|felix felicie felicia felicite feliciano felicien
la|Frère, du même sang|Brother, of the same blood|Hermano, de la misma sangre|germain germaine german
la|Gloire|Glory|Gloria|gloria
la|Honneur|Honour|Honor|honore honorine honorin enora
la|Joyeux|Cheerful|Alegre|hilaire hilary hillary hilario
la|Juste|Just|Justo|justin justine juste justina justo
la|Lys|Lily|Lirio|lily lilian liliane lili liliana lilia lylia lilly lillian lys lilya lylou
la|De la mer|Of the sea|Del mar|marin marine marina marinette marino
la|Le plus grand|The greatest|El más grande|maxime maximilien max maximilian maximus maximiliano maxence maxine massimo maksim maxim maximin maximo
la|Venu de Maurétanie, au teint sombre|From Mauretania, dark-skinned|De Mauritania, de tez oscura|maurice mauricette mauricio moritz morris maurizio
?la|Sens perdu, peut-être d'origine berbère|Meaning lost, perhaps of Berber origin|Sentido perdido, quizá de origen bereber|monique monica monika
la|Jour de naissance, Noël|Day of birth, Christmas|Día del nacimiento, Navidad|nathalie natalia natacha natasha noel noelle natalie noelie noella nathaly noeline natale
la|Huitième|Eighth|Octavo|octave octavie octavia octavio
la|Olivier, arbre de paix|Olive tree, tree of peace|Olivo, árbol de paz|olivier olivia oliver olive
la|Né à Pâques|Born at Easter|Nacido en Pascua|pascal pascale pascaline pasquale pascual
la|Noble, patricien|Noble, patrician|Noble, patricio|patrick patrice patricia patricio patrizia
la|Ancienne, vénérable|Ancient, venerable|Antigua, venerable|priscilla priscille priscillia
la|Cinquième|Fifth|Quinto|quentin quintin quintino
la|Reine, royal|Queen, royal|Reina, real|regine regis regina reine reina
?la|Rameur, ou de la ville de Reims|Oarsman, or from the city of Reims|Remero, o de la ciudad de Reims|remi remy remigio
la|Né à nouveau|Born again|Nacido de nuevo|rene renee renato renata
la|De Rome|From Rome|De Roma|romain romane roman romana romaine
la|Pèlerin de Rome|Pilgrim to Rome|Peregrino de Roma|romeo
la|Rose|Rose|Rosa|rose rosa rosalie rosy roseline rosine rosie rosita roselyne rosalia rozenn
la|Du peuple des Sabins|Of the Sabine people|Del pueblo de los sabinos|sabine sabina sabin savina
la|De la famille romaine des Sergii|Of the Roman family of the Sergii|De la familia romana de los Sergios|serge sergio sergei serguei sergine
la|Grave, sérieux|Stern, serious|Severo, serio|severine severin severino severo
la|Solennelle|Solemn|Solemne|solene solange solenne solenn soline solena
la|De la forêt|Of the forest|Del bosque|sylvain sylvie sylvia silvia sylvaine sylvestre silvio sylviane silvana silvain sylvette silvere
la|De la famille du roi Tatius|Of the family of King Tatius|De la familia del rey Tacio|tatiana tania tanya
la|Petite ourse|Little bear|Osita|ursule ursula
?gr|Porteuse de victoire ; la légende y lit « vraie image »|Bringer of victory; legend reads it as “true image”|Portadora de victoria; la leyenda lee «imagen verdadera»|veronique veronica veronika
la|Violette|Violet|Violeta|violette viola violet violeta violaine
la|Vivant|Alive|Vivo|vivien viviane vivian vivienne bibiana
la|De la famille romaine des Verginii|Of the Roman family of the Verginii|De la familia romana de los Virginios|virginie virginia virgile virgilio
la|Digne d'être aimée|Worthy of love|Digna de ser amada|amandine amanda amand mandy
la|Aimé|Loved|Amado|aime aimee amy
la|Consacré à Apollon|Devoted to Apollo|Consagrado a Apolo|apolline apollinaire apoline apolonia
la|De Gabies, près de Rome|From Gabii, near Rome|De Gabios, cerca de Roma|gabin
la|Blanc, ou de la ville d'Albe|White, or from the city of Alba|Blanco, o de la ciudad de Alba|alban albane albin albina albain aubin aubine
la|Lion|Lion|León|leon leo leonie leona lionel leonce leonidas lyon leonel
la|Lune|Moon|Luna|luna louna
la|Élu, choisi|Chosen|Elegido|eloi eloy
la|Heureux, chanceux|Fortunate|Afortunado|faustine fausto faustin faust
la|De la famille romaine des Livii|Of the Roman family of the Livii|De la familia romana de los Livios|livia livio
la|De la famille romaine des Marii|Of the Roman family of the Marii|De la familia romana de los Marios|marius mario
?la|De la famille romaine des Aelii ; souvent rapproché du Soleil|Of the Roman family of the Aelii; often linked to the Sun|De la familia romana de los Elios; a menudo ligado al Sol|eliane eliana elliana
la|Grâce|Grace|Gracia|grace gracia graziella graciela grazia
la|Sauveur|Saviour|Salvador|salvador salvatore sauveur
la|Douleurs, celles de la Vierge|Sorrows, those of the Virgin|Los dolores de la Virgen|dolores lola lolita
la|Espérance|Hope|Esperanza|esperanza esperance hope
la|Colombe|Dove|Paloma|colombe paloma colomba columba
la|Admirable|Admirable|Admirable|mireille mireia miranda mirella
ge|Homme libre|Free man|Hombre libre|charles charlotte charline charlene carole caroline carolina carla carlos carlo karl carl karla carol charly charlie carlota karolina carolane charley carolyn
ge|Franc, homme libre|Frank, free man|Franco, hombre libre|francois francoise francis francine franck frank francisco francesco francesca france francette franca soizic frances paco franz
ge|Illustre au combat|Famous in battle|Ilustre en el combate|louis louise louisa lou loic luis luisa ludovic luigi ludwig lewis clovis aloys louison loick luiz ludo
ge|Lou et Anne réunies|Lou and Anne together|Lou y Ana juntas|louane louann louanne
ge|Aigle qui gouverne|Ruling eagle|Águila que gobierna|arnaud arnold arnaude arnaldo
ge|Blanche, éclatante|White, shining|Blanca, resplandeciente|blanche bianca blanca
ge|Lance hardie|Bold spear|Lanza audaz|gerard gerardo gerhard geraud
ge|Celui qui gouverne par la lance|He who rules by the spear|El que gobierna con la lanza|gerald geraldine geraldo jerry
ge|Esprit, pensée|Mind, thought|Mente, pensamiento|hugo hugues hugh huguette hugette ugo hugolin
ge|Force au combat|Strength in battle|Fuerza en el combate|mathilde matilda maud mathilda tilda mahaut maude matilde
ge|Entière, universelle|Whole, universal|Entera, universal|emma
ge|Vaillante au travail|Industrious|Trabajadora|amelie amelia amalia ameline amalya
ge|Chef de l'armée|Ruler of the army|Jefe del ejército|gauthier walter gautier gaultier
ge|Volonté et casque : le protecteur résolu|Will and helmet: the resolute protector|Voluntad y yelmo: el protector decidido|guillaume william guillemette wilhelm willy liam willem guillermo bill wilhelmine wilma will guilhem guglielmo guillem
?ge|Forêt, bois|Forest, wood|Bosque, madera|guy guido
?no|Bâton des Goths|Staff of the Goths|Bastón de los godos|gustave gustavo gustav
ge|Maître de la maison|Ruler of the home|Señor de la casa|henri henriette harry enrique henrik heinrich enrico henry harriet henrietta
?ge|Forme italienne d'Henri, ou la fin de Lorenzo|Italian form of Henry, or the end of Lorenzo|Forma italiana de Enrique, o el final de Lorenzo|enzo
ge|Esprit brillant|Bright mind|Mente brillante|hubert huberte
ge|Gloire éclatante|Bright fame|Gloria resplandeciente|robert roberte roberto robin roberta rupert bob bobby robyn
ge|Lance glorieuse|Famous spear|Lanza gloriosa|roger rogelio
ge|Loup glorieux|Famous wolf|Lobo glorioso|rodolphe rudolf rudy rodolfo
ge|Loup de bon conseil|Wise wolf|Lobo de buen consejo|raoul raul ralph
ge|Gloire du pays|Fame of the land|Gloria del país|roland rolande orlando rolando
ge|Glorieux et puissant|Famous and powerful|Glorioso y poderoso|rodrigue rodrigo roderick
ge|Protecteur de bon conseil|Wise protector|Protector de buen consejo|raymond raymonde ramon ramona
ge|Celui qui gouverne avec sagesse|He who rules wisely|El que gobierna con sabiduría|renaud reynald reginald ronald reynaldo renaude
ge|Puissant et hardi|Powerful and bold|Poderoso y audaz|richard ricardo riccardo rick ricky
ge|Puissant parmi le peuple|Mighty among the people|Poderoso entre el pueblo|thierry dietrich derek dirk
ge|Hardi parmi le peuple|Bold among the people|Audaz entre el pueblo|thibault thibaut thibaud theobald thibauld leopold leopoldine leopoldo
ge|Fort comme un ours|Strong as a bear|Fuerte como un oso|bernard bernadette bernardo bernardin bernhard bernardette
ge|Corbeau éclatant|Bright raven|Cuervo resplandeciente|bertrand bertram beltran
ge|Brillante, illustre|Bright, famous|Brillante, ilustre|berthe bertha berta
ge|Brun|Brown|Moreno|bruno brune
ge|D'une noblesse éclatante|Bright through nobility|De nobleza resplandeciente|albert alberte alberto alberta albertine aubert
en|Conseillé par les elfes|Counselled by elves|Aconsejado por los elfos|alfred alfredo
ge|Noble|Noble|Noble|adele adeline adelaide alice alicia alison aline alix heidi adelina adela alisson alyson alina alyssa allison
ge|Noble et prêt au combat|Noble and ready|Noble y preparado|alphonse alfonso alphonsine alonso
ge|Homme d'armes|Man of the army|Hombre de armas|armand armande armando armandine herman hermann
no|Beauté divine|Divine beauty|Belleza divina|astrid
no|Celui qui règne toujours|He who rules forever|El que reina siempre|eric erik erika erica erick
ge|Celui qui règne en paix|Peaceful ruler|El que reina en paz|frederic frederique federico frederick friedrich fred freddy frederica fritz frida frederik
ge|Voyageur audacieux|Bold traveller|Viajero audaz|ferdinand fernand fernande fernando hernan
?ge|Paix de Dieu|Peace of God|Paz de Dios|geoffroy geoffrey jeffrey jeff godefroy geoffroi
ge|Gage éclatant|Bright pledge|Prenda resplandeciente|gilbert gilberte gilberto
ge|Gage, serment|Pledge|Prenda, promesa|gisele gisela giselle ghislain ghislaine gislaine
?ge|Femme de la lignée|Woman of the kin|Mujer del linaje|genevieve genoveva
ge|Travail, ardeur|Work, zeal|Trabajo, ardor|ida
no|Belle comme le dieu Ing|Beautiful as the god Ing|Bella como el dios Ing|ingrid
ge|Hardi comme un lion|Bold as a lion|Audaz como un león|leonard leonardo leonhard lenny
ge|Éclat du Nord|Brightness of the North|Resplandor del Norte|norbert norberto
ge|Richesse, patrimoine|Wealth, heritage|Riqueza, patrimonio|odile odette otto odilon
?no|Lance des dieux|Spear of the gods|Lanza de los dioses|oscar oskar
en|Lance prospère|Prosperous spear|Lanza próspera|edgar edgardo
en|Gardien des richesses|Guardian of wealth|Guardián de la riqueza|edouard edward eduardo eduard eddy eddie
en|Protecteur des richesses|Protector of wealth|Protector de la riqueza|edmond edmund edmonde edmundo
en|Riche et combative|Rich in battle|Rica en el combate|edith
en|Ami prospère|Prosperous friend|Amigo próspero|edwin
ge|Sérieux, résolu|Earnest|Serio, decidido|ernest ernestine ernesto ernst
?ge|Du nom ancien Ava ; en français, c'est aussi une noisette|From the old name Ava; in French it is also a hazelnut|Del antiguo nombre Ava; en francés es también una avellana|aveline
?ge|Sans doute du nom ancien Ava ; sens discuté|Probably from the old name Ava; meaning debated|Quizá del antiguo nombre Ava; sentido discutido|evelyne eveline evelyn ava avelina evelina
?oc|Nom des cours d'Aquitaine ; sens discuté|A name from the courts of Aquitaine; meaning debated|Nombre de las cortes de Aquitania; sentido discutido|eleonore eleanor leonor leonore elinor eleonora lenor
?ge|Saine et généreuse|Hale and wide|Sana y generosa|heloise eloise eloisa
?ge|Richesse venue d'ailleurs|Foreign riches|Riqueza de otra tierra|elodie alodie
?ge|Toute vraie|All true|Toda verdadera|elvire elvira
?ge|Puissant à l'ouvrage|Powerful worker|Poderoso en el trabajo|aymeric emeric aimeric emerick aymerick americo emerik
ge|Paix et volonté|Peace and will|Paz y voluntad|wilfried wilfrid wilfred
ge|L'if, arbre des archers|The yew, tree of archers|El tejo, árbol de los arqueros|yves yvette yvonne yvon ivo erwan erwann yvelise yvette
ge|Amie du peuple|Friend of the people|Amiga del pueblo|ludivine
ge|Glorieuse au combat|Glorious in battle|Gloriosa en el combate|clotilde clothilde
ge|Lance et ours|Spear and bear|Lanza y oso|berengere berenger
ge|Forte lance|Strong spear|Lanza fuerte|gertrude
en|Noble force|Noble strength|Noble fuerza|audrey
no|Belle victoire|Beautiful victory|Bella victoria|sigrid
no|Jeune homme|Young man|Joven|sven svenja
no|Tonnerre|Thunder|Trueno|thor
no|Pierre de Thor|Thor's stone|Piedra de Thor|thorsten torsten
no|La Dame|The Lady|La Señora|freya freyja
no|Fureur, inspiration|Fury, inspiration|Furia, inspiración|odin
no|Celui qui se souvient ; le gardien de ce puits|He who remembers; the guardian of this well|El que recuerda; el guardián de este pozo|mimir
no|Ours|Bear|Oso|bjorn
no|Héritier|Heir|Heredero|leif
no|Conseil et armée|Counsel and army|Consejo y ejército|ragnar rainier rainer
no|Chef de l'armée|Army ruler|Jefe del ejército|harald harold
no|Descendant des ancêtres|Descendant of the ancestors|Descendiente de los antepasados|olaf olav
no|Guerrier, combattant|Warrior|Guerrero|gunnar
no|Récit|Tale|Relato|saga
no|Vie, protection|Life, protection|Vida, protección|liv
?no|Force de la maison|Strength of the house|Fuerza de la casa|solveig
no|Guerrier du dieu Ing|Warrior of the god Ing|Guerrero del dios Ing|igor
no|Sainte, bénie|Holy, blessed|Santa, bendita|olga helga oleg
?ce|Rocher, ou beau|Rock, or handsome|Roca, o hermoso|alain alan allan alana allen alaine
?ce|Ours|Bear|Oso|arthur arturo artur
?ce|Tacheté, moucheté|Speckled|Moteado|brice bryce
ce|Élevée, puissante|High, mighty|Elevada, poderosa|brigitte bridget brigida birgit britt brigit
ce|Prince|Prince|Príncipe|brendan mael maelle maelys maelie maelyne maely
?ce|Colline, ou noble|Hill, or noble|Colina, o noble|brian bryan briana brianna brayan
?ce|Petit roi|Little king|Pequeño rey|ryan
?ce|Saint breton ; sens discuté|Breton saint; meaning debated|Santo bretón; sentido discutido|corentin corentine
ce|Blanche, bénie|White, blessed|Blanca, bendita|gwenael gwenaelle gwendoline gwendolyn gwen gwenola gwenn gwendal
ce|Gaélique|Gael|Gaélico|gael gaelle
ce|Beau de naissance|Handsome by birth|Hermoso de nacimiento|kevin kevyn
?ce|Petit guerrier|Little warrior|Pequeño guerrero|killian kylian kilian kilyan kelian
ce|Gage lumineux|Bright pledge|Prenda luminosa|malo
ce|Née de la mer|Sea-born|Nacida del mar|morgane morgan morgana
ce|Champion|Champion|Campeón|nolan nolann
ce|Petit phoque|Little seal|Foca pequeña|ronan
ce|Chien de feu, le guerrier ardent|Fire hound, the fiery warrior|Perro de fuego, el guerrero ardiente|tanguy tangi
?ce|Tumulte|Tumult|Tumulto|tristan
?ce|Né de l'if, ou bien né|Born of the yew, or well born|Nacido del tejo, o bien nacido|ewen ewan owen euan
ce|Lumière|Light|Luz|elouan elowan elouane
ce|Blanche, claire|White, fair|Blanca, clara|fiona finn finley
ce|Blanche et douce, Guenièvre|White and smooth, Guinevere|Blanca y suave, Ginebra|jennifer jenifer jenna jenny guenievre ginevra yennifer
ce|Fils de la vague|Son of the wave|Hijo de la ola|dylan
ce|Petit creux, un lieu d'Écosse|Little hollow, a place in Scotland|Pequeña hondonada, un lugar de Escocia|logan
ce|Détroit|Strait|Estrecho|kyle
ce|Brun, sombre|Brown, dark|Moreno, oscuro|donovan duncan
ce|Ami des chiens|Lover of hounds|Amigo de los perros|connor conor
ce|Petit feu|Little fire|Pequeño fuego|aidan aiden ayden aydan
ce|Brune|Dark-haired|Morena|keira kiera ciara
?ce|Claire comme Chiara, ou brune comme Ciara|Bright like Chiara, or dark like Ciara|Clara como Chiara, o morena como Ciara|kiara
ce|Beau|Handsome|Hermoso|kenneth kenny
?ce|Souveraine, princesse|Ruler, princess|Soberana, princesa|gladys gwladys
ce|Mer brillante|Bright sea|Mar brillante|muriel
ce|Sainte de Noyal, en Bretagne|Holy one of Noyal, in Brittany|Santa de Noyal, en Bretaña|nolwenn
ce|Ours et prince|Bear and prince|Oso y príncipe|armel armelle
ce|Ardent au combat|Eager for battle|Ardiente en el combate|herve
ce|Marie la blanche|Mary the fair|María la blanca|maiwenn
ce|La Severn, une rivière de légende|The Severn, a river of legend|El Severn, un río de leyenda|sabrina
?ce|Guerrière|Warrior|Guerrera|kelly
en|Clairière, prairie|Clearing, meadow|Claro, pradera|kimberly kimberley ashley shirley hailey haley bradley
en|Colline aux genêts|Hill of broom|Colina de retamas|brandon
en|Couvreur|Tiler|Tejador|tyler
en|Tailleur|Tailor|Sastre|taylor
en|Né dans Peter Pan, en 1904|Made famous by Peter Pan, in 1904|Famoso por Peter Pan, en 1904|wendy
en|Inventé par l'écrivain Swift ; aussi un papillon|Invented by the writer Swift; also a butterfly|Inventado por el escritor Swift; también una mariposa|vanessa
en|Bruyère|Heather|Brezo|heather
en|Houx|Holly|Acebo|holly
en|Rubis|Ruby|Rubí|ruby
en|Marguerite, l'œil du jour|Daisy, the day's eye|Margarita, el ojo del día|daisy
en|Écossais|From Scotland|Escocés|scott
en|Joie|Joy|Alegría|joy
fr|Le jade, pierre verte|Jade, the green stone|El jade, piedra verde|jade
fr|Perle|Pearl|Perla|perle pearl
fr|L'ambre, résine dorée|Amber, golden resin|El ámbar, resina dorada|ambre amber ambra ambrine
fr|Corail|Coral|Coral|coralie coraline coral
fr|L'alizé, le vent des tropiques|The trade wind|El alisio, viento de los trópicos|alizee alizea
fr|L'océan|The ocean|El océano|oceane ocean
fr|Une plante odorante|Marjoram, a fragrant plant|La mejorana, planta aromática|marjolaine
fr|La capucine, une fleur|The nasturtium flower|La capuchina, una flor|capucine
fr|La garance, plante qui donne le rouge|Madder, the plant that gives red|La rubia, planta que da el rojo|garance
fr|La prune|Plum|Ciruela|prune
fr|L'églantine, la rose sauvage|The wild rose|La rosa silvestre|eglantine
fr|Le cygne|Swan|El cisne|swann swan
?fr|Un diminutif tendre, connu depuis un film de 1997|A tender pet name, known since a 1997 film|Un diminutivo tierno, conocido por una película de 1997|lilou
ge|De Rose et Marie|From Rose and Mary|De Rosa y María|romy rosemarie rosemary
oc|Lieu des Landes où l'on honore la Vierge au lys|A place in Gascony honouring the Virgin of the lily|Lugar de Gascuña donde se honra a la Virgen del lirio|maylis mailys
ba|Maison neuve|New house|Casa nueva|xavier javier xaviera xabi
ba|Aimée|Beloved|Amada|maite
ba|La fin|The end|El final|amaia amaya
ba|Visitation|Visitation|Visitación|iker
es|Pilier|Pillar|Pilar|pilar
es|Grâces, merci|Mercies|Mercedes, gracias|mercedes
es|Rosée|Dew|Rocío|rocio
es|Montagne dentelée|Serrated mountain|Montaña dentada|montserrat montse
ge|Prêt au combat|Ready for battle|Preparado para el combate|gonzalo
?ge|Gardien de tous|Guardian of all|Guardián de todos|alvaro
?la|Ardent, comme le feu|Fiery|Ardiente como el fuego|ignace ignacio inigo inaki
sl|Chère, aimée|Dear, beloved|Querida, amada|mila milena milan ludmila ludmilla milica
sl|Espérance|Hope|Esperanza|nadege nadine nadejda
?sl|Espérance en slave, ou celle qui appelle en arabe|Hope in Slavic, or she who calls in Arabic|Esperanza en eslavo, o la que llama en árabe|nadia nadya
sl|Celui qui règne avec gloire|He who rules with glory|El que reina con gloria|vladimir wladimir vlad
sl|Celui qui se couvre de gloire|He who becomes glorious|El que se cubre de gloria|stanislas stan stanislaw
sl|Foi|Faith|Fe|vera
sl|Lumineuse|Shining|Luminosa|svetlana
?sl|Sens discuté, peut-être loup|Meaning debated, perhaps wolf|Sentido discutido, quizá lobo|boris
?sl|La fin de noms comme Antonina ; fillette en espagnol|The end of names like Antonina; little girl in Spanish|El final de nombres como Antonina; niña|nina
?sl|Cher, aimé|Dear, beloved|Querido, amado|milo milos
ar|Digne de louange|Worthy of praise|Digno de alabanza|mohamed mohammed muhammad mehmet mamadou mohammad ahmed ahmad mahmoud amadou ahmet mohamad
ar|Élevé, noble|High, noble|Elevado, noble|ali aaliyah alya aliya aliyah sami samy samia
ar|Digne de confiance|Trustworthy|Digno de confianza|amine amina amin aminata
ar|Prince|Prince|Príncipe|amir amira emir
ar|Compagnon agréable|Pleasant companion|Compañero agradable|anis anissa
ar|Le Job de la Bible|The Job of the Bible|El Job de la Biblia|ayoub ayub
?ar|Eau, fraîcheur|Water, freshness|Agua, frescura|bilal
ar|Unique|Unique|Único|farid farida wahid
ar|Celle qui sèvre l'enfant|She who weans the child|La que desteta al niño|fatima fatma fatou fatoumata
ar|Beau, bon|Handsome, good|Hermoso, bueno|hassan hassane hocine hussein houcine hasan husayn
ar|Sage|Wise|Sabio|hakim
?ar|Fort, comme un lion|Strong, like a lion|Fuerte como un león|hamza
?ar|Prophète du Coran ; sens discuté|Prophet of the Quran; meaning debated|Profeta del Corán; sentido discutido|idris driss idriss
ar|Foi|Faith|Fe|imane iman
ar|Sollicitude|Care|Atención, cuidado|inaya
ar|Beauté|Beauty|Belleza|jamal djamel jamel jamila djamila
pe|Fleur de jasmin|Jasmine flower|Flor de jazmín|jasmine yasmine yasmina jasmin jazmin yasmin
ar|Parfait|Perfect|Perfecto|kamel kamal kamil kamila
ar|Généreux|Generous|Generoso|karim karima
ar|Née avant terme|Born early|Nacida antes de tiempo|khadija khadidja kadija
ar|Éternel|Eternal|Eterno|khaled khalid
ar|Nuit|Night|Noche|leila layla leyla laila
?ar|Tendre, ou jeune palmier|Tender, or young palm|Tierna, o palmera joven|lina lyna
ar|Roi|King|Rey|malik malika
ar|Bien guidé|Rightly guided|Bien guiado|mehdi mahdi medhi rachid rachida
ar|Lumineux|Luminous|Luminoso|mounir mounira
ar|L'élu|The chosen one|El elegido|mustapha mustafa moustapha
ar|Noble|Noble|Noble|nabil nabila cherif
ar|Celui qui obtient|He who attains|El que logra|nael
?ar|Celui qui étanche sa soif|He who quenches his thirst|El que sacia su sed|nahel nahil
ar|Bonheur, douceur|Bliss|Dicha, dulzura|naim naima
ar|Celui qui donne la victoire|He who grants victory|El que da la victoria|nasser nacer nasr
ar|Lumière|Light|Luz|nour noor noura nur nora norah
ar|Longue vie|Long life|Larga vida|omar oumar umar
ar|Celle qui contemple|She who gazes|La que contempla|rania ranya
ar|Désaltéré, verdoyant|Well-watered, lush|Saciado, frondoso|rayan rayane rayanne rayyan
ar|Gazelle blanche|White gazelle|Gacela blanca|rim rym
ar|Heureux|Happy|Feliz|said saida
ar|Droiture|Righteousness|Rectitud|salah
ar|Sain et sauf|Safe and sound|Sano y salvo|salim salima selim salma selma
ar|Compagnon des veillées|Evening companion|Compañero de veladas|samir samira
?ar|Nom de compagnons du Prophète ; sens discuté|A name of the Prophet's companions; meaning debated|Nombre de compañeros del Profeta; sentido discutido|sofiane soufiane sofian ousmane othmane osman
ar|L'étoile du matin, qui frappe à la porte|The morning star, knocking at the door|El lucero del alba, que llama a la puerta|tarek tariq tarik
ar|Nouveau-né|Newborn|Recién nacido|walid
ar|Deux lettres qui ouvrent une sourate du Coran|Two letters that open a sura of the Quran|Dos letras que abren una sura del Corán|yacine yassine yasin yassin
ar|Croissance, abondance|Growth, abundance|Crecimiento, abundancia|zaid ziad zyad zied
?ar|Une fleur parfumée|A fragrant flower|Una flor perfumada|zineb zeineb zaynab zeynep
ar|Éclatante, en fleur|Radiant, in bloom|Resplandeciente, en flor|zohra zahra
ar|Vivante|Alive|Viva|aicha aisha aïssatou aissatou
ar|Signe, verset|Sign, verse|Signo, versículo|aya
ar|Le monde|The world|El mundo|dounia dunia
ar|Bien-aimé|Beloved|Amado|habib habiba
ar|Tendresse|Tenderness|Ternura|hanane hanan
ar|La bonne direction|Right guidance|La buena dirección|houda huda
ar|Honneur, générosité|Honour, generosity|Honor, generosidad|ikram
ar|Inspiration|Inspiration|Inspiración|ilham
ar|Trésor|Treasure|Tesoro|kenza kenzi
ar|Douce, bienveillante|Gentle, kind|Dulce, bondadosa|latifa
ar|Celle qui marche avec grâce|She who walks with grace|La que camina con gracia|maissa mayssa
ar|Don, cadeau|Gift|Regalo|nawel nawal
ar|Pure|Pure|Pura|safia safiya safa
ar|Beau de visage|Handsome|De rostro hermoso|wassim wassila wasim
ar|Les Pléiades|The Pleiades|Las Pléyades|soraya
ar|Serviteur de Dieu|Servant of God|Siervo de Dios|abdallah abdoulaye abdullah abdel
pe|Douce|Sweet|Dulce|sirine cyrine shirine syrine
pe|Celui qui maintient le bien|He who upholds the good|El que mantiene el bien|darius dario daria
pe|Lumineuse, aurore|Bright, dawn|Luminosa, aurora|roxane roxanne roxana
tu|Première lettre de l'alphabet, svelte comme elle|First letter of the alphabet, slender like it|Primera letra del alfabeto, esbelta como ella|elif
tu|Halo de lune|Moon halo|Halo de luna|aylin
tu|Mer|Sea|Mar|deniz
ta|Bienvenue|Welcome|Bienvenida|maeva
ta|Océan|Ocean|Océano|moana
ja|Neige, ou bonheur|Snow, or happiness|Nieve, o felicidad|yuki
ak|Né un vendredi|Born on a Friday|Nacido un viernes|kofi
ak|Né un samedi|Born on a Saturday|Nacido un sábado|kwame
en|Fils de Maud|Son of Maud|Hijo de Maud|madison maddison
fr|La Lorraine|Lorraine|Lorena, la región francesa|lorena lorraine
?ce|Champion, ou nuage|Champion, or cloud|Campeón, o nube|neil neal niall
?la|Nourricière en latin, âme en espagnol|Nourishing in Latin, soul in Spanish|Nutricia en latín; alma|alma
en|Un nom moderne, apparu aux États-Unis|A modern name, coined in the United States|Un nombre moderno, surgido en Estados Unidos|jayden
ar|Ferme|Firm|Firme|kais qais
fr|Un lieu de Bourgogne, sans doute une terre de pierres|A place in Burgundy, probably stony land|Un lugar de Borgoña, quizá tierra de piedras|chantal chantale
?ge|Du peuple des Goths|Of the Gothic people|Del pueblo de los godos|jocelyne jocelyn joscelin josselin joselyne
la|Joie|Joy|Alegría|laetitia leticia letizia letitia
en|Un nom d'Ivanhoé, le roman de Walter Scott|A name from Ivanhoe, Walter Scott's novel|Un nombre de Ivanhoe, la novela de Walter Scott|cedric cedrick
gr|Celui qui baptise|He who baptises|El que bautiza|baptiste battista bautista
?es|Souvent rattaché à saint Jacques ; sens discuté|Often linked to Saint James; meaning debated|A menudo ligado a Santiago; sentido discutido|diego
?gr|Des Doriens, peuple grec|Of the Dorians, a Greek people|De los dorios, pueblo griego|dorian doriane dorine doria
he|Arbre|Tree|Árbol|ilan ilana
?it|La fin de noms comme Giovannino ; petit garçon en espagnol|The end of names like Giovannino; little boy in Spanish|El final de nombres como Giovannino; niño|nino
ja|Le sens change avec les caractères japonais choisis|The meaning changes with the Japanese characters chosen|El sentido cambia con los caracteres japoneses elegidos|kenzo
la|De Gaète, en Italie|From Gaeta, in Italy|De Gaeta, en Italia|gaetan gaetane gaetano
?gr|Un nom grec ancien ; sens discuté|An ancient Greek name; meaning debated|Un antiguo nombre griego; sentido discutido|thais
?he|Léa et Anne réunies|Leah and Anne together|Lea y Ana juntas|leana leane leanne
?he|Une forme récente d'Anne, la grâce|A recent form of Anne, grace|Una forma reciente de Ana, la gracia|anaelle annaelle
?he|Une variante de Léa|A variant of Leah|Una variante de Lea|lia lya
?ce|Une forme bretonne, proche d'Élouan, la lumière|A Breton form, close to Elouan, light|Una forma bretona, cercana a Elouan, la luz|loan loane
?fr|La fin de Georginette ou de Geneviève|The end of Georginette or Geneviève|El final de Georginette o de Geneviève|ginette
?gr|Violette|Violet|Violeta|yolande yolanda
?ge|Un vieux nom normand ; sens discuté|An old Norman name; meaning debated|Un antiguo nombre normando; sentido discutido|arlette
fr|Marie et Hélène réunies|Mary and Helen together|María y Elena juntas|marylene marilene mylene maryleine
la|De Chypre|From Cyprus|De Chipre|cyprien cipriano
gr|Le levant, l'orient|The sunrise, the east|El levante, el oriente|anatole
?ge|Forte à l'ouvrage ; une héroïne de légende|Strong at work; a heroine of legend|Fuerte en el trabajo; una heroína de leyenda|melisande melissandre
?en|Sens discuté|Meaning debated|Sentido discutido|melvin melvyn
?ar|Silex, pierre à feu|Flint, firestone|Sílex, piedra de fuego|marwan marouane marwane
?ar|Le père de Marie dans le Coran|The father of Mary in the Quran|El padre de María en el Corán|imran imrane
ar|Amitié, compagnie|Friendliness, company|Amistad, compañía|anas anass
ar|Juste|Just|Justo|adel adil
ar|Beauté, grâce|Beauty, grace|Belleza, gracia|zayn zain
ar|La pleine lune|The full moon|La luna llena|badr
ar|Le croissant de lune|The crescent moon|La luna creciente|hilal
ar|Celle qui apaise|She who comforts|La que consuela|assia
ar|Jardin, paradis|Garden, paradise|Jardín, paraíso|janna jannah
?ar|Jeune lionne|Young lioness|Leona joven|hafsa
sa|La Lune|The Moon|La Luna|chandra
?gr|Le chasseur changé en constellation|The hunter turned into a constellation|El cazador convertido en constelación|orion
ar|L'aigle en vol, une étoile de l'Aigle|The flying eagle, a star of Aquila|El águila en vuelo, estrella del Águila|altair
ge|Armée éclatante|Bright army|Ejército resplandeciente|herbert
ge|Casque divin|Divine helmet|Yelmo divino|anselme anselmo
ge|Glorieux souverain|Famous ruler|Soberano glorioso|romuald
gr|Viril|Virile|Viril|arsene
la|Ferme, solide|Firm, solid|Firme, sólido|firmin fermin
gr|Cadeau de la déesse Isis|Gift of the goddess Isis|Regalo de la diosa Isis|isidore isadora isidro isidoro
he|Dieu a secouru|God has helped|Dios ha ayudado|lazare lazaro
la|Prospère|Prosperous|Próspero|prosper prospero
gr|Le vent d'ouest|The west wind|El viento del oeste|zephyr zephyrine zephir
la|De Sidon, en Phénicie|From Sidon, in Phoenicia|De Sidón, en Fenicia|sidonie
la|De la ville|Of the city|De la ciudad|urbain`;
const nu = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const LIVRE = new Map();
for (const l of RACINES.split('\n')) { const [o, fr, en, es, noms] = l.split('|'), f = { origine: o.replace('?', ''), discute: o[0] === '?', fr, en, es }; for (const n of noms.split(' ')) LIVRE.set(nu(n), f) }

/* le futhark récent, seize runes pour toutes les lettres : [x1, y1, x2, y2], le haut en positif, comme les runes de la margelle */
const TRACES = {
  f: [[-.3, -1, -.3, 1], [-.3, -.05, .45, .6], [-.3, .4, .3, .95]], u: [[-.42, -1, -.42, 1], [-.42, 1, .42, .4], [.42, .4, .42, -1]], th: [[-.32, -1, -.32, 1], [-.32, .55, .38, .1], [.38, .1, -.32, -.35]],
  r: [[-.38, -1, -.38, 1], [-.38, 1, .36, .6], [.36, .6, -.38, .1], [-.38, .1, .42, -1]], k: [[-.2, -1, -.2, 1], [-.2, -.05, .45, .85]], h: [[0, -1, 0, 1], [-.45, .4, .45, -.4], [-.45, -.4, .45, .4]],
  n: [[0, -1, 0, 1], [-.45, .4, .45, -.1]], i: [[0, -1, 0, 1]], a: [[0, -1, 0, 1], [-.45, -.1, .45, .4]], s: [[-.34, 1, -.34, -.1], [-.34, -.1, .34, .35], [.34, .35, .34, -1]],
  t: [[0, -1, 0, 1], [0, 1, -.5, .5], [0, 1, .5, .5]], b: [[-.34, -1, -.34, 1], [-.34, 1, .36, .5], [.36, .5, -.34, 0], [-.34, 0, .36, -.5], [.36, -.5, -.34, -1]],
  m: [[0, -1, 0, 1], [0, 0, -.6, .9], [0, 0, .6, .9]], l: [[-.12, -1, -.12, 1], [-.12, 1, .42, .4]],
};
/* à l'oreille, comme les graveurs : d et t, b et p, g et k partagent une rune, o s'écrit u, e s'écrit i, et on ne grave pas deux fois la même rune de suite */
function runes(nom) {
  let s = nom.toLowerCase().normalize('NFC').replace(/ç/g, 's').replace(/[èéêë]/g, 'E').normalize('NFD').replace(/[^a-zE]/g, '');
  s = s.replace(/^mi(ch|k|ck)/, 'mik').replace(/(qu|[glv])es$/, '$1').replace(/([^aeEouy])e$/, '$1').replace(/E/g, 'e')
    .replace(/chr/g, 'kr').replace(/chl/g, 'kl').replace(/s?ch/g, 's').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/th/g, 'T').replace(/qu/g, 'k').replace(/gu(?=[eiy])/g, 'g').replace(/gn/g, 'ni')
    .replace(/eaux?|aux?/g, 'o').replace(/ou/g, 'u').replace(/c(?=[eiy])/g, 's').replace(/ge(?=[aou])/g, 'j').replace(/x/g, 'ks').replace(/(?!^)h/g, '');
  const D = { a: 'a', b: 'b', c: 'k', d: 't', e: 'i', f: 'f', g: 'k', h: 'h', i: 'i', j: 'i', k: 'k', l: 'l', m: 'm', n: 'n', o: 'u', p: 'b', q: 'k', r: 'r', s: 's', t: 't', T: 'th', u: 'u', v: 'u', w: 'u', y: 'i', z: 's' };
  return [...s].map(x => D[x]).filter((x, i, l) => x && x !== l[i - 1]);
}
window.Prenoms = {
  TRACES, runes,
  /* un prénom composé se lit morceau par morceau */
  cherche: nom => { const tout = LIVRE.get(nu(nom)); if (tout) return [{ mot: nom.trim(), ...tout }]; return nom.trim().split(/[-\s]+/).filter(Boolean).map(mot => ({ mot, ...LIVRE.get(nu(mot)) })) },
  combien: LIVRE.size,
};
}
