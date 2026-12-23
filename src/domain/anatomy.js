/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra anatomy, segun el nombre del modulo.
 */
export const ANATOMY_CARDS = [
  {
    "id": "anat_extensor_corto_del_dedo_gordo",
    "nombre": "Extensor corto del dedo gordo",
    "nombreEn": "Extensor hallucis brevis",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Parte lateral y dorsal del calcáneo.",
    "insercion": "Falange proximal del dedo gordo.",
    "funcion": "Extensión y aducción del dedo gordo.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_corto_del_dedo_gordo",
    "nombre": "Flexor corto del dedo gordo",
    "nombreEn": "Flexor hallucis brevis",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Cuboides y huesos cuneiformes.",
    "insercion": "Cabeza medial: base medial de la 1.ª falange proximal; cabeza lateral: base lateral de la 1.ª falange proximal.",
    "funcion": "Flexión del dedo gordo en la articulación metatarsofalángica y soporte del arco longitudinal medial del pie.",
    "imagen": ""
  },
  {
    "id": "anat_interoseos_dorsales",
    "nombre": "Interóseos dorsales",
    "nombreEn": "Dorsal interossei",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Bases del 1.º al 5.º metatarsiano.",
    "insercion": "Bases de las falanges proximales del 2.º al 5.º dedo.",
    "funcion": "Abducción del 2.º al 4.º dedo y flexión en las articulaciones metatarsofalángicas.",
    "imagen": ""
  },
  {
    "id": "anat_cuadrado_plantar",
    "nombre": "Cuadrado plantar",
    "nombreEn": "Quadratus plantae",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Superficie medial y lateral del calcáneo.",
    "insercion": "Tendón del flexor largo de los dedos.",
    "funcion": "Asiste al flexor largo de los dedos en la flexión del 2.º al 5.º dedo.",
    "imagen": ""
  },
  {
    "id": "anat_abductor_del_dedo_gordo",
    "nombre": "Abductor del dedo gordo",
    "nombreEn": "Abductor hallucis",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Tubérculo medial del calcáneo.",
    "insercion": "Base medial de la 1.ª falange proximal.",
    "funcion": "Flexión y abducción del dedo gordo; soporta el arco longitudinal medial del pie.",
    "imagen": ""
  },
  {
    "id": "anat_aductor_del_dedo_gordo",
    "nombre": "Aductor del dedo gordo",
    "nombreEn": "Adductor hallucis",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Cabeza transversa: ligamentos metatarsofalángicos del 3.º al 5.º dedo. Cabeza oblicua: cuneiforme lateral, cuboides y bases del 2.º al 5.º metatarsiano.",
    "insercion": "Base lateral de la 1.ª falange proximal.",
    "funcion": "Aducción del dedo gordo; soporta los arcos transverso y longitudinal del pie.",
    "imagen": ""
  },
  {
    "id": "anat_lumbricales_del_pie",
    "nombre": "Lumbricales del pie",
    "nombreEn": "Lumbricals",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Tendón del flexor largo de los dedos.",
    "insercion": "Bases de las falanges proximales del 2.º al 5.º dedo.",
    "funcion": "Flexión y aducción del 2.º al 5.º dedo.",
    "imagen": ""
  },
  {
    "id": "anat_interoseos_plantares",
    "nombre": "Interóseos plantares",
    "nombreEn": "Plantar interossei",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Lado medial del 3.º al 5.º metatarsiano.",
    "insercion": "Lado medial de las falanges proximales del 3.º al 5.º dedo.",
    "funcion": "Aducción del 3.º al 5.º dedo y flexión en las articulaciones metatarsofalángicas.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_corto_de_los_dedos",
    "nombre": "Flexor corto de los dedos",
    "nombreEn": "Flexor digitorum brevis",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Tubérculo medial del calcáneo.",
    "insercion": "Falanges medias del 2.º al 5.º dedo.",
    "funcion": "Flexión del 2.º al 5.º dedo en la articulación interfalángica proximal; soporta el arco longitudinal del pie.",
    "imagen": ""
  },
  {
    "id": "anat_abductor_del_quinto_dedo",
    "nombre": "Abductor del quinto dedo",
    "nombreEn": "Abductor digiti minimi",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Tubérculos medial y lateral del calcáneo.",
    "insercion": "Lado lateral de la 5.ª falange proximal.",
    "funcion": "Flexión y abducción del 5.º dedo; soporta el arco longitudinal lateral del pie.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_corto_del_quinto_dedo",
    "nombre": "Flexor corto del quinto dedo",
    "nombreEn": "Flexor digiti minimi brevis",
    "region": "Pie",
    "grupoApp": "Pie",
    "origen": "Base del 5.º metatarsiano.",
    "insercion": "Base de la 5.ª falange proximal.",
    "funcion": "Flexión del dedo pequeño en la articulación metatarsofalángica; soporta el arco longitudinal lateral del pie.",
    "imagen": ""
  },
  {
    "id": "anat_plantar",
    "nombre": "Plantar",
    "nombreEn": "Plantaris",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Línea supracondílea lateral del fémur.",
    "insercion": "Superficie posterior del calcáneo.",
    "funcion": "Flexión plantar.",
    "imagen": ""
  },
  {
    "id": "anat_tibial_anterior",
    "nombre": "Tibial anterior",
    "nombreEn": "Tibialis anterior",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Cóndilo y superficie lateral de la tibia, membrana interósea.",
    "insercion": "Cara plantar del cuneiforme medial y base del primer metatarsiano.",
    "funcion": "Dorsiflexión y supinación.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_largo_de_los_dedos",
    "nombre": "Flexor largo de los dedos",
    "nombreEn": "Flexor digitorum longus",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Superficie posterior de la tibia (por debajo de la línea del sóleo).",
    "insercion": "Bases de las falanges distales del 2.º al 5.º dedo.",
    "funcion": "Flexión plantar, supinación y flexión del 2.º al 5.º dedo.",
    "imagen": ""
  },
  {
    "id": "anat_gastrocnemio_gemelos",
    "nombre": "Gastrocnemio (Gemelos)",
    "nombreEn": "Gastrocnemius",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Cóndilos del fémur (lateral y medial).",
    "insercion": "Superficie posterior del calcáneo a través del tendón de Aquiles.",
    "funcion": "Flexión plantar, supinación y flexión de la rodilla.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_largo_de_los_dedos",
    "nombre": "Extensor largo de los dedos",
    "nombreEn": "Extensor digitorum longus",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Cóndilo lateral de la tibia y superficie anterior del peroné.",
    "insercion": "Falanges distales del 2.º al 5.º dedo.",
    "funcion": "Dorsiflexión, pronación y extensión del 2.º al 5.º dedo.",
    "imagen": ""
  },
  {
    "id": "anat_tibial_posterior",
    "nombre": "Tibial posterior",
    "nombreEn": "Tibialis posterior",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Membrana interósea y caras posterolaterales de la tibia y el peroné.",
    "insercion": "Hueso navicular, metatarsianos 1.º al 3.º y cuneiformes 1.º al 3.º.",
    "funcion": "Flexión plantar y supinación.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_largo_del_dedo_gordo",
    "nombre": "Extensor largo del dedo gordo",
    "nombreEn": "Extensor hallucis longus",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Dos cuartos medios de la superficie anterior de la tibia y membrana interósea.",
    "insercion": "Falange distal del dedo gordo.",
    "funcion": "Extensión del dedo gordo y dorsiflexión.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_largo_del_dedo_gordo",
    "nombre": "Flexor largo del dedo gordo",
    "nombreEn": "Flexor hallucis longus",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Cara posterior del peroné y membrana interósea.",
    "insercion": "Base de la 1.ª falange distal.",
    "funcion": "Flexión del dedo gordo, flexión plantar, supinación y estabilización del arco del pie.",
    "imagen": ""
  },
  {
    "id": "anat_soleo",
    "nombre": "Sóleo",
    "nombreEn": "Soleus",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Cabeza del peroné, tercio superior del cuerpo del peroné y línea del sóleo de la tibia.",
    "insercion": "Superficie posterior del calcáneo a través del tendón de Aquiles.",
    "funcion": "Flexión plantar y supinación.",
    "imagen": ""
  },
  {
    "id": "anat_peroneo_largo",
    "nombre": "Peroneo largo",
    "nombreEn": "Fibularis / Peroneus longus",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Cabeza del peroné y parte proximal del peroné.",
    "insercion": "Cara plantar de la base del 1.º metatarsiano y del hueso cuneiforme medial.",
    "funcion": "Flexión plantar y pronación.",
    "imagen": ""
  },
  {
    "id": "anat_peroneo_corto",
    "nombre": "Peroneo corto",
    "nombreEn": "Fibularis / Peroneus brevis",
    "region": "Pierna",
    "grupoApp": "Pierna",
    "origen": "Dos tercios distales de la cara lateral del peroné.",
    "insercion": "Tuberosidad del 5.º metatarsiano.",
    "funcion": "Flexión plantar y pronación.",
    "imagen": ""
  },
  {
    "id": "anat_vasto_medial",
    "nombre": "Vasto medial",
    "nombreEn": "Vastus medialis",
    "region": "Extensores de rodilla",
    "grupoApp": "Extensores de rodilla",
    "origen": "Labio medial de la línea áspera y línea intertrocantérica.",
    "insercion": "Rótula a través del tendón del cuádriceps (tuberosidad tibial).",
    "funcion": "Extensión de la rodilla.",
    "imagen": ""
  },
  {
    "id": "anat_vasto_lateral",
    "nombre": "Vasto lateral",
    "nombreEn": "Vastus lateralis",
    "region": "Extensores de rodilla",
    "grupoApp": "Extensores de rodilla",
    "origen": "Labio lateral de la línea áspera y base del trocánter mayor.",
    "insercion": "Rótula a través del tendón del cuádriceps (tuberosidad tibial).",
    "funcion": "Extensión de la rodilla.",
    "imagen": ""
  },
  {
    "id": "anat_sartorio",
    "nombre": "Sartorio",
    "nombreEn": "Sartorius",
    "region": "Extensores de rodilla",
    "grupoApp": "Extensores de rodilla",
    "origen": "Espina ilíaca anterosuperior (EIAS).",
    "insercion": "Pata de ganso.",
    "funcion": "Cadera: flexión, abducción y rotación externa. Rodilla: extensión y rotación interna.",
    "imagen": ""
  },
  {
    "id": "anat_semimembranoso",
    "nombre": "Semimembranoso",
    "nombreEn": "Semimembranosus",
    "region": "Flexores de rodilla",
    "grupoApp": "Flexores de rodilla",
    "origen": "Tuberosidad isquiática.",
    "insercion": "Cóndilo medial de la tibia.",
    "funcion": "Cadera: extensión. Rodilla: flexión y rotación interna.",
    "imagen": ""
  },
  {
    "id": "anat_biceps_femoral_cabeza_larga",
    "nombre": "Bíceps femoral (cabeza larga)",
    "nombreEn": "Biceps femoris - long head",
    "region": "Flexores de rodilla",
    "grupoApp": "Flexores de rodilla",
    "origen": "Tuberosidad isquiática.",
    "insercion": "Cabeza del peroné.",
    "funcion": "Cadera: extensión y aducción. Rodilla: flexión y rotación externa.",
    "imagen": ""
  },
  {
    "id": "anat_semitendinoso",
    "nombre": "Semitendinoso",
    "nombreEn": "Semitendinosus",
    "region": "Flexores de rodilla",
    "grupoApp": "Flexores de rodilla",
    "origen": "Tuberosidad isquiática.",
    "insercion": "Pata de ganso.",
    "funcion": "Cadera: extensión. Rodilla: flexión y rotación interna.",
    "imagen": ""
  },
  {
    "id": "anat_biceps_femoral_cabeza_corta",
    "nombre": "Bíceps femoral (cabeza corta)",
    "nombreEn": "Biceps femoris - short head",
    "region": "Flexores de rodilla",
    "grupoApp": "Flexores de rodilla",
    "origen": "Labio lateral de la línea áspera.",
    "insercion": "Cabeza del peroné.",
    "funcion": "Rodilla: flexión y rotación externa.",
    "imagen": ""
  },
  {
    "id": "anat_popliteo",
    "nombre": "Poplíteo",
    "nombreEn": "Popliteus",
    "region": "Flexores de rodilla",
    "grupoApp": "Flexores de rodilla",
    "origen": "Cóndilo lateral del fémur y cuerno posterior del menisco lateral.",
    "insercion": "Parte posterior por debajo de los cóndilos tibiales.",
    "funcion": "Rodilla: flexión, rotación interna y estabilidad.",
    "imagen": ""
  },
  {
    "id": "anat_aductor_mayor",
    "nombre": "Aductor mayor",
    "nombreEn": "Adductor magnus",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Porción aductora: rama inferior del pubis. Porción isquiotibial: tuberosidad isquiática.",
    "insercion": "Porción aductora: línea áspera. Porción isquiotibial: tubérculo del aductor.",
    "funcion": "Extensión, rotación externa y aducción de la cadera.",
    "imagen": ""
  },
  {
    "id": "anat_vasto_intermedio",
    "nombre": "Vasto intermedio",
    "nombreEn": "Vastus intermedius",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Superficie anterior del fémur.",
    "insercion": "Rótula a través del tendón del cuádriceps (tuberosidad tibial).",
    "funcion": "Extensión de la rodilla.",
    "imagen": ""
  },
  {
    "id": "anat_gracil",
    "nombre": "Grácil",
    "nombreEn": "Gracilis",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Rama inferior del pubis.",
    "insercion": "Pata de ganso.",
    "funcion": "Cadera: aducción y flexión. Rodilla: flexión y rotación interna.",
    "imagen": ""
  },
  {
    "id": "anat_pectineo",
    "nombre": "Pectíneo",
    "nombreEn": "Pectineus",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Línea pectínea del pubis.",
    "insercion": "Línea pectínea del fémur.",
    "funcion": "Flexión, aducción y rotación externa de la cadera.",
    "imagen": ""
  },
  {
    "id": "anat_aductor_corto",
    "nombre": "Aductor corto",
    "nombreEn": "Adductor brevis",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Rama inferior del pubis.",
    "insercion": "Línea áspera.",
    "funcion": "Aducción y rotación externa.",
    "imagen": ""
  },
  {
    "id": "anat_aductor_largo",
    "nombre": "Aductor largo",
    "nombreEn": "Adductor longus",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Rama superior del pubis.",
    "insercion": "Tercio medio de la línea áspera.",
    "funcion": "Flexión, aducción y rotación externa de la cadera.",
    "imagen": ""
  },
  {
    "id": "anat_recto_femoral",
    "nombre": "Recto femoral",
    "nombreEn": "Rectus femoris",
    "region": "Aductores",
    "grupoApp": "Aductores",
    "origen": "Espina ilíaca anteroinferior (EIAI).",
    "insercion": "Tuberosidad tibial (a través del ligamento rotuliano).",
    "funcion": "Cadera: flexión, abducción y rotación externa. Rodilla: extensión.",
    "imagen": ""
  },
  {
    "id": "anat_tensor_de_la_fascia_lata",
    "nombre": "Tensor de la fascia lata",
    "nombreEn": "Tensor fascia latae",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Espina ilíaca anterosuperior (EIAS).",
    "insercion": "Tracto iliotibial y tubérculo de Gerdy.",
    "funcion": "Cadera: flexión, abducción y rotación externa; estabiliza la rodilla a través de la banda iliotibial.",
    "imagen": ""
  },
  {
    "id": "anat_piriforme",
    "nombre": "Piriforme",
    "nombreEn": "Piriformis",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Superficie anterior del sacro.",
    "insercion": "Aspecto superior del trocánter mayor.",
    "funcion": "Rotación externa, abducción y extensión.",
    "imagen": ""
  },
  {
    "id": "anat_gluteo_medio",
    "nombre": "Glúteo medio",
    "nombreEn": "Gluteus medius",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Superficie glútea del ilion.",
    "insercion": "Trocánter mayor.",
    "funcion": "Abducción y estabilización de la pelvis en el plano frontal; porción anterior: rotación interna y flexión; porción posterior: rotación externa y extensión.",
    "imagen": ""
  },
  {
    "id": "anat_psoas_mayor",
    "nombre": "Psoas mayor",
    "nombreEn": "Psoas major",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Caras laterales de las vértebras y discos T12-L4, y apófisis transversas de L1-L5.",
    "insercion": "Trocánter menor.",
    "funcion": "Cadera: flexión, abducción y rotación externa. Columna lumbar: unilateralmente rotación al lado opuesto e inclinación lateral al mismo lado; bilateralmente extensión.",
    "imagen": ""
  },
  {
    "id": "anat_cuadrado_femoral",
    "nombre": "Cuadrado femoral",
    "nombreEn": "Quadratus femoris",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Aspecto lateral de la tuberosidad isquiática.",
    "insercion": "Cresta intertrocantérica.",
    "funcion": "Rotación externa y aducción.",
    "imagen": ""
  },
  {
    "id": "anat_gluteo_menor",
    "nombre": "Glúteo menor",
    "nombreEn": "Gluteus minimus",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Superficie externa del ilion.",
    "insercion": "Trocánter mayor.",
    "funcion": "Abducción y estabilidad en el plano frontal.",
    "imagen": ""
  },
  {
    "id": "anat_gluteo_mayor",
    "nombre": "Glúteo mayor",
    "nombreEn": "Gluteus maximus",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Superficie posterolateral del sacro y cóccix, ligamento sacrotuberoso, parte posterior de la cresta ilíaca y fascia toracolumbar.",
    "insercion": "Parte superior: tracto iliotibial. Parte inferior: tuberosidad glútea.",
    "funcion": "Cadera: extensión, rotación externa, abducción (parte superior) y aducción (parte inferior); estabiliza la rodilla a través del tracto iliotibial.",
    "imagen": ""
  },
  {
    "id": "anat_iliaco",
    "nombre": "Ilíaco",
    "nombreEn": "Iliacus",
    "region": "Cadera",
    "grupoApp": "Cadera",
    "origen": "Fosa ilíaca.",
    "insercion": "Trocánter menor.",
    "funcion": "Flexión, aducción y rotación externa de la cadera.",
    "imagen": ""
  },
  {
    "id": "anat_cuadrado_lumbar",
    "nombre": "Cuadrado lumbar",
    "nombreEn": "Quadratus lumborum",
    "region": "Core",
    "grupoApp": "Core",
    "origen": "Cresta ilíaca.",
    "insercion": "12.ª costilla y apófisis transversas de L1-L4.",
    "funcion": "Unilateralmente: flexión lateral hacia el mismo lado. Bilateralmente: extensión de la columna lumbar.",
    "imagen": ""
  },
  {
    "id": "anat_recto_abdominal",
    "nombre": "Recto abdominal",
    "nombreEn": "Rectus abdominis",
    "region": "Core",
    "grupoApp": "Core",
    "origen": "Cartílagos costales 5.º al 7.º y apófisis xifoides.",
    "insercion": "Cresta púbica (cerca de la sínfisis del pubis).",
    "funcion": "Unilateralmente: flexión lateral. Bilateralmente: flexión del tronco, retroversión pélvica y ayuda en la espiración.",
    "imagen": ""
  },
  {
    "id": "anat_oblicuo_interno_del_abdomen",
    "nombre": "Oblicuo interno del abdomen",
    "nombreEn": "Internal abdominal oblique",
    "region": "Core",
    "grupoApp": "Core",
    "origen": "Mitad lateral del ligamento inguinal, parte interna de la cresta ilíaca y fascia toracolumbar.",
    "insercion": "Costillas 10.ª a 12.ª y línea alba.",
    "funcion": "Unilateralmente: flexión lateral y rotación hacia el mismo lado. Bilateralmente: flexión del tronco y ayuda en la espiración.",
    "imagen": ""
  },
  {
    "id": "anat_oblicuo_externo_del_abdomen",
    "nombre": "Oblicuo externo del abdomen",
    "nombreEn": "External abdominal oblique",
    "region": "Core",
    "grupoApp": "Core",
    "origen": "Superficie externa de las costillas 5.ª a 12.ª.",
    "insercion": "Línea alba, mitad anterior de la cresta ilíaca, tubérculo púbico y ligamento inguinal.",
    "funcion": "Unilateralmente: rotación al lado opuesto y flexión lateral al mismo lado. Bilateralmente: flexión del tronco, espiración y ayuda en la anteversión pélvica.",
    "imagen": ""
  },
  {
    "id": "anat_transverso_del_abdomen",
    "nombre": "Transverso del abdomen",
    "nombreEn": "Transversus abdominis",
    "region": "Core",
    "grupoApp": "Core",
    "origen": "Superficie interna del cartílago costal de las costillas 7.ª a 12.ª, fascia toracolumbar, cresta ilíaca y mitad lateral del ligamento inguinal.",
    "insercion": "Línea alba y cresta púbica.",
    "funcion": "Unilateralmente: rotación al mismo lado. Bilateralmente: espiración.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_largo_del_pulgar",
    "nombre": "Extensor largo del pulgar",
    "nombreEn": "Extensor pollicis longus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Tercio medio del cúbito y membrana interósea.",
    "insercion": "Base de la falange distal del pulgar.",
    "funcion": "Extensión del pulgar y abducción (desviación radial).",
    "imagen": ""
  },
  {
    "id": "anat_extensor_corto_del_pulgar",
    "nombre": "Extensor corto del pulgar",
    "nombreEn": "Extensor pollicis brevis",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Tercio inferior de la superficie posterior del radio y membrana interósea.",
    "insercion": "Base de la falange proximal del pulgar.",
    "funcion": "Extensión del pulgar y abducción (desviación radial).",
    "imagen": ""
  },
  {
    "id": "anat_abductor_largo_del_pulgar",
    "nombre": "Abductor largo del pulgar",
    "nombreEn": "Abductor pollicis longus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Superficies posteriores del cúbito y radio, membrana interósea.",
    "insercion": "Base del 1.º metacarpiano.",
    "funcion": "Abducción (desviación radial) y abducción del pulgar.",
    "imagen": ""
  },
  {
    "id": "anat_palmar_largo",
    "nombre": "Palmar largo",
    "nombreEn": "Palmaris longus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo medial.",
    "insercion": "Aponeurosis palmar.",
    "funcion": "Flexión de muñeca y codo; tensa la aponeurosis palmar.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_cubital_del_carpo",
    "nombre": "Flexor cubital del carpo",
    "nombreEn": "Flexor carpi ulnaris",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo medial del húmero y cúbito.",
    "insercion": "Pisiforme, base del 5.º metacarpiano y gancho del ganchoso.",
    "funcion": "Flexión de muñeca y aducción (desviación cubital).",
    "imagen": ""
  },
  {
    "id": "anat_supinador",
    "nombre": "Supinador",
    "nombreEn": "Supinator",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo lateral del húmero y cúbito.",
    "insercion": "Tercio proximal del radio, distal a la tuberosidad del radio.",
    "funcion": "Supinación.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_del_indice",
    "nombre": "Extensor del índice",
    "nombreEn": "Extensor indicis",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Cuarto distal de la superficie posterior del cúbito y membrana interósea.",
    "insercion": "Expansión extensora del dedo índice.",
    "funcion": "Extensión del segundo dedo y extensión de la muñeca.",
    "imagen": ""
  },
  {
    "id": "anat_braquiorradial",
    "nombre": "Braquiorradial",
    "nombreEn": "Brachioradialis",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Cresta supracondílea lateral.",
    "insercion": "Apófisis estiloides del radio.",
    "funcion": "Flexión del codo.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_comun_de_los_dedos",
    "nombre": "Extensor común de los dedos",
    "nombreEn": "Extensor digitorum",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo lateral.",
    "insercion": "Falanges distales del 2.º al 5.º dedo.",
    "funcion": "Extensión de la muñeca y de los dedos.",
    "imagen": ""
  },
  {
    "id": "anat_pronador_redondo",
    "nombre": "Pronador redondo",
    "nombreEn": "Pronator teres",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Cabeza humeral: epicóndilo medial. Cabeza cubital: apófisis coronoides.",
    "insercion": "Superficie lateral del radio.",
    "funcion": "Pronación y flexión del codo.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_radial_corto_del_carpo",
    "nombre": "Extensor radial corto del carpo",
    "nombreEn": "Extensor carpi radialis brevis",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo lateral.",
    "insercion": "Base del 3.º metacarpiano.",
    "funcion": "Flexión del codo y extensión de la muñeca.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_largo_del_pulgar",
    "nombre": "Flexor largo del pulgar",
    "nombreEn": "Flexor pollicis longus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Mitad media de la superficie anterior del radio y membrana interósea.",
    "insercion": "Base de la falange distal del pulgar.",
    "funcion": "Flexión de la muñeca, abducción (desviación radial) y flexión del pulgar.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_profundo_de_los_dedos",
    "nombre": "Flexor profundo de los dedos",
    "nombreEn": "Flexor digitorum profundus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Cuerpo proximal del cúbito y membrana interósea.",
    "insercion": "Falange distal de los dedos 2.º al 5.º.",
    "funcion": "Flexión de la muñeca y de los dedos.",
    "imagen": ""
  },
  {
    "id": "anat_flexor_radial_del_carpo",
    "nombre": "Flexor radial del carpo",
    "nombreEn": "Flexor carpi radialis",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo medial del húmero.",
    "insercion": "Base del 2.º metacarpiano.",
    "funcion": "Flexión y abducción en la muñeca.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_del_menique",
    "nombre": "Extensor del meñique",
    "nombreEn": "Extensor digiti minimi",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo lateral.",
    "insercion": "Falange distal del 5.º dedo.",
    "funcion": "Extensión de la muñeca, aducción (desviación cubital) y extensión del 5.º dedo.",
    "imagen": ""
  },
  {
    "id": "anat_pronador_cuadrado",
    "nombre": "Pronador cuadrado",
    "nombreEn": "Pronator quadratus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Cuarto distal de la superficie anterior del cúbito.",
    "insercion": "Cuarto distal de la superficie anterior del radio.",
    "funcion": "Pronación.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_cubital_del_carpo",
    "nombre": "Extensor cubital del carpo",
    "nombreEn": "Extensor carpi ulnaris",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo lateral y cara posterior del cúbito.",
    "insercion": "Base del 5.º metacarpiano.",
    "funcion": "Extensión de la muñeca y aducción (desviación cubital).",
    "imagen": ""
  },
  {
    "id": "anat_flexor_superficial_de_los_dedos",
    "nombre": "Flexor superficial de los dedos",
    "nombreEn": "Flexor digitorum superficialis",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Epicóndilo medial, parte medial del radio y apófisis coronoides.",
    "insercion": "Bases de las falanges medias de los dedos 2.º al 5.º.",
    "funcion": "Flexión de los dedos 2.º al 5.º en las articulaciones interfalángicas y metacarpofalángicas; flexión de la muñeca.",
    "imagen": ""
  },
  {
    "id": "anat_extensor_radial_largo_del_carpo",
    "nombre": "Extensor radial largo del carpo",
    "nombreEn": "Extensor carpi radialis longus",
    "region": "Antebrazo",
    "grupoApp": "Antebrazo",
    "origen": "Cresta supracondílea lateral.",
    "insercion": "Superficie posterior del 2.º metacarpiano.",
    "funcion": "Flexión del codo, extensión de la muñeca y abducción (desviación radial).",
    "imagen": ""
  },
  {
    "id": "anat_braquial",
    "nombre": "Braquial",
    "nombreEn": "Brachialis",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Aspecto anterior del húmero.",
    "insercion": "Tuberosidad del cúbito.",
    "funcion": "Flexión del codo.",
    "imagen": ""
  },
  {
    "id": "anat_coracobraquial",
    "nombre": "Coracobraquial",
    "nombreEn": "Coracobrachialis",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Apófisis coracoides.",
    "insercion": "Diáfisis media del húmero.",
    "funcion": "Aducción y flexión.",
    "imagen": ""
  },
  {
    "id": "anat_triceps_braquial",
    "nombre": "Tríceps braquial",
    "nombreEn": "Triceps brachii",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Cabeza larga: tubérculo infraglenoideo de la escápula. Cabezas medial y lateral: aspecto posterior del húmero.",
    "insercion": "Olécranon.",
    "funcion": "Cabeza larga: extensión y aducción del hombro, extensión del codo. Cabezas medial y lateral: extensión del codo.",
    "imagen": ""
  },
  {
    "id": "anat_biceps_braquial",
    "nombre": "Bíceps braquial",
    "nombreEn": "Biceps brachii",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Cabeza larga: tubérculo supraglenoideo de la escápula. Cabeza corta: apófisis coracoides.",
    "insercion": "Tuberosidad del radio y fascia del antebrazo a través de la aponeurosis bicipital.",
    "funcion": "Flexión y supinación del antebrazo; ayuda en la flexión del hombro.",
    "imagen": ""
  },
  {
    "id": "anat_anconeo",
    "nombre": "Ancóneo",
    "nombreEn": "Anconeus",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Lado dorsal del epicóndilo lateral.",
    "insercion": "Olécranon y cara posterior del cúbito.",
    "funcion": "Extensión del codo; tensa la cápsula articular.",
    "imagen": ""
  },
  {
    "id": "anat_esternocleidomastoideo",
    "nombre": "Esternocleidomastoideo",
    "nombreEn": "Sternocleidomastoid",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Cabeza clavicular: tercio medial de la clavícula. Cabeza esternal: manubrio del esternón (anterolateral).",
    "insercion": "Apófisis mastoides.",
    "funcion": "Rotación hacia el lado opuesto, flexión lateral hacia el mismo lado; bilateralmente: extensión del cuello.",
    "imagen": ""
  },
  {
    "id": "anat_pectoral_mayor",
    "nombre": "Pectoral mayor",
    "nombreEn": "Pectoralis major",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Cabeza clavicular: mitad medial de la clavícula. Cabeza esternocostal: esternón y costillas 1.ª a 6.ª. Cabeza abdominal: aponeurosis del oblicuo externo.",
    "insercion": "Cresta del tubérculo mayor.",
    "funcion": "Aducción, flexión y rotación interna.",
    "imagen": ""
  },
  {
    "id": "anat_redondo_mayor",
    "nombre": "Redondo mayor",
    "nombreEn": "Teres major",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Ángulo inferior de la escápula.",
    "insercion": "Surco intertubercular (labio medial).",
    "funcion": "Extensión, rotación interna y aducción.",
    "imagen": ""
  },
  {
    "id": "anat_subclavio",
    "nombre": "Subclavio",
    "nombreEn": "Subclavius",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Primera costilla y cartílago.",
    "insercion": "Surco subclavio de la clavícula.",
    "funcion": "Estabiliza la clavícula y eleva la primera costilla al respirar.",
    "imagen": ""
  },
  {
    "id": "anat_supraespinoso",
    "nombre": "Supraespinoso",
    "nombreEn": "Supraspinatus",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Fosa supraespinosa.",
    "insercion": "Tubérculo mayor (carilla superior).",
    "funcion": "Abducción y estabilización del hombro.",
    "imagen": ""
  },
  {
    "id": "anat_elevador_de_la_escapula",
    "nombre": "Elevador de la escápula",
    "nombreEn": "Levator scapulae",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Apófisis transversas de C1-C4.",
    "insercion": "Ángulo superior de la escápula.",
    "funcion": "Eleva y rota la escápula; flexión lateral y rotación de la cabeza hacia el mismo lado.",
    "imagen": ""
  },
  {
    "id": "anat_dorsal_ancho",
    "nombre": "Dorsal ancho",
    "nombreEn": "Latissimus dorsi",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Apófisis espinosas de T7-T12, costillas 10.ª a 12.ª, parte posterior de la cresta ilíaca, fascia toracolumbar y ángulo inferior de la escápula.",
    "insercion": "Surco intertubercular.",
    "funcion": "Extensión, rotación interna, aducción y ayuda en la espiración.",
    "imagen": ""
  },
  {
    "id": "anat_subescapular",
    "nombre": "Subescapular",
    "nombreEn": "Subscapularis",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Fosa subescapular.",
    "insercion": "Tubérculo menor.",
    "funcion": "Rotación interna y estabilización del hombro.",
    "imagen": ""
  },
  {
    "id": "anat_pectoral_menor",
    "nombre": "Pectoral menor",
    "nombreEn": "Pectoralis minor",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "3.ª a 5.ª costilla.",
    "insercion": "Apófisis coracoides.",
    "funcion": "Músculo accesorio de la inspiración; lleva la escápula hacia delante.",
    "imagen": ""
  },
  {
    "id": "anat_romboides_mayor_y_menor",
    "nombre": "Romboides (mayor y menor)",
    "nombreEn": "Rhomboids",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Romboides mayor: apófisis espinosas T1-T4. Romboides menor: apófisis espinosas C6-C7.",
    "insercion": "Romboides mayor: borde medial de la escápula. Romboides menor: borde medial de la escápula a la altura de la espina.",
    "funcion": "Retracción y estabilización de la escápula.",
    "imagen": ""
  },
  {
    "id": "anat_deltoides",
    "nombre": "Deltoides",
    "nombreEn": "Deltoid",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Porción anterior (clavicular): tercio lateral de la clavícula. Porción media (acromial): acromion. Porción posterior (espinal): espina de la escápula.",
    "insercion": "Tuberosidad deltoidea.",
    "funcion": "Anterior: rotación interna, aducción y flexión. Media: abducción. Posterior: rotación externa, aducción y extensión.",
    "imagen": ""
  },
  {
    "id": "anat_redondo_menor",
    "nombre": "Redondo menor",
    "nombreEn": "Teres minor",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Borde lateral de la escápula.",
    "insercion": "Tubérculo mayor del húmero.",
    "funcion": "Rotación externa y aducción.",
    "imagen": ""
  },
  {
    "id": "anat_trapecio",
    "nombre": "Trapecio",
    "nombreEn": "Trapezius",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Porción descendente: protuberancia occipital externa, línea nucal superior y apófisis espinosas C1-C7. Porción transversa: apófisis espinosas C7-T3. Porción ascendente: apófisis espinosas T4-T12.",
    "insercion": "Porción descendente: tercio lateral de la clavícula. Porción transversa: espina de la escápula y acromion. Porción ascendente: espina de la escápula.",
    "funcion": "Descendente: elevación de la escápula, flexión lateral hacia el mismo lado, rotación al lado opuesto y extensión de cabeza y cuello. Transversa: retracción de la escápula. Ascendente: retracción y depresión de la escápula.",
    "imagen": ""
  },
  {
    "id": "anat_infraespinoso",
    "nombre": "Infraespinoso",
    "nombreEn": "Infraspinatus",
    "region": "Cintura escapular y brazo",
    "grupoApp": "Cintura escapular y brazo",
    "origen": "Fosa infraespinosa.",
    "insercion": "Tubérculo mayor.",
    "funcion": "Rotación externa.",
    "imagen": ""
  },
  {
    "id": "anat_recto_anterior_de_la_cabeza",
    "nombre": "Recto anterior de la cabeza",
    "nombreEn": "Rectus capitis anterior",
    "region": "Cuello profundo",
    "grupoApp": "Cuello profundo",
    "origen": "Masa lateral del atlas.",
    "insercion": "Superficie inferior de la porción basilar del hueso occipital.",
    "funcion": "Unilateralmente: flexión lateral. Bilateralmente: flexión de la cabeza.",
    "imagen": ""
  },
  {
    "id": "anat_recto_lateral_de_la_cabeza",
    "nombre": "Recto lateral de la cabeza",
    "nombreEn": "Rectus capitis lateralis",
    "region": "Cuello profundo",
    "grupoApp": "Cuello profundo",
    "origen": "Apófisis transversa del atlas.",
    "insercion": "Superficie inferior de la apófisis yugular del hueso occipital.",
    "funcion": "Unilateralmente: flexión lateral. Bilateralmente: flexión de la cabeza.",
    "imagen": ""
  },
  {
    "id": "anat_largo_del_cuello",
    "nombre": "Largo del cuello",
    "nombreEn": "Longus colli",
    "region": "Cuello profundo",
    "grupoApp": "Cuello profundo",
    "origen": "Parte superior: apófisis transversas C3-C5. Parte intermedia: cara anterior de los cuerpos vertebrales C5-T3. Parte inferior: cara anterior de los cuerpos vertebrales T1-T3.",
    "insercion": "Parte superior: tubérculo anterior de C1. Parte intermedia: cara anterior de los cuerpos vertebrales C2-C5. Parte inferior: apófisis transversas de C5-C6.",
    "funcion": "Bilateralmente: flexión. Unilateralmente: flexión lateral y rotación hacia el mismo lado.",
    "imagen": ""
  },
  {
    "id": "anat_musculos_escalenos",
    "nombre": "Músculos escalenos",
    "nombreEn": "Scalene muscles",
    "region": "Cuello profundo",
    "grupoApp": "Cuello profundo",
    "origen": "Anterior: apófisis transversas C3-C6. Medio: apófisis transversas C3-C7. Posterior: apófisis transversas C5-C7.",
    "insercion": "Anterior: primera costilla. Medio: primera costilla (por detrás del anterior). Posterior: segunda costilla.",
    "funcion": "Unilateralmente: flexión lateral. Bilateralmente: flexión y ayuda en la inhalación.",
    "imagen": ""
  },
  {
    "id": "anat_largo_de_la_cabeza",
    "nombre": "Largo de la cabeza",
    "nombreEn": "Longus capitis",
    "region": "Cuello profundo",
    "grupoApp": "Cuello profundo",
    "origen": "Apófisis transversas de C3-C6.",
    "insercion": "Porción basilar del hueso occipital.",
    "funcion": "Unilateralmente: flexión lateral y rotación hacia el mismo lado. Bilateralmente: flexión de la cabeza.",
    "imagen": ""
  }
];

export const ANATOMY_GROUPS = [
  'Pie',
  'Pierna',
  'Extensores de rodilla',
  'Flexores de rodilla',
  'Aductores',
  'Cadera',
  'Core',
  'Antebrazo',
  'Cintura escapular y brazo',
  'Cuello profundo'
];

const CARD_FIELDS = ['nombre', 'nombreEn', 'region', 'origen', 'insercion', 'funcion', 'imagen'];

/** Valida y normaliza una tarjeta anatómica conservando sus campos adicionales. */
export function normalizeAnatomyCard(input, id = input?.id) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la tarjeta anatómica no son válidos.');
  }
  if ((typeof id !== 'string' && typeof id !== 'number') || !String(id).trim()) {
    throw new Error('El identificador de la tarjeta anatómica no es válido.');
  }
  const card = { ...input, id: String(id) };
  CARD_FIELDS.forEach((field) => {
    const value = card[field] === undefined || card[field] === null ? '' : card[field];
    if (typeof value !== 'string') throw new Error(`El campo "${field}" de la tarjeta debe ser texto.`);
    const normalized = value.trim();
    const maxLength = field === 'nombre' ? 100 : field === 'region' ? 80 : 1000;
    if (normalized.length > maxLength) throw new Error(`El campo "${field}" supera el límite de ${maxLength} caracteres.`);
    if (field === 'nombre' && !normalized) throw new Error('La tarjeta necesita un nombre.');
    if (field === 'region' && !normalized) throw new Error('La tarjeta necesita una región.');
    card[field] = normalized;
  });
  if (typeof card.grupoApp !== 'string' || !card.grupoApp.trim()) card.grupoApp = 'General';
  card.grupoApp = card.grupoApp.trim();
  if (typeof card.imagen !== 'string') card.imagen = '';
  return card;
}

/** Une el atlas base con tarjetas propias, modificaciones, ocultaciones e imágenes locales. */
export function readAnatomyData(database) {
  const source = database ?? {};
  const custom = readCardList(source.anatomiaPersonalizadas, 'anatomiaPersonalizadas');
  const hidden = readIdList(source.anatomiaOcultas, 'anatomiaOcultas');
  const overrides = readObjectMap(source.anatomiaEditadas, 'anatomiaEditadas');
  const photos = readStringMap(source.anatomiaFotos, 'anatomiaFotos');
  const progress = readAnatomyProgress(source.anatomiaProgreso);
  const baseCards = ANATOMY_CARDS
    .filter((card) => !hidden.has(card.id))
    .map((card) => normalizeAnatomyCard({ ...card, ...(overrides[card.id] || {}) }, card.id));
  const cards = [...custom, ...baseCards];
  const ids = new Set();
  cards.forEach((card) => {
    if (ids.has(card.id)) throw new Error(`La tarjeta anatómica "${card.id}" está duplicada.`);
    ids.add(card.id);
  });
  Object.entries(photos).forEach(([id, photo]) => {
    if (!ids.has(id)) return;
    if (typeof photo !== 'string' || !photo.startsWith('data:image/')) {
      throw new Error(`La imagen local de la tarjeta "${id}" no es válida.`);
    }
  });
  return {
    cards,
    photos: Object.fromEntries(Object.entries(photos).filter(([id]) => ids.has(id))),
    progress
  };
}

/** Prepara los campos editables con valores seguros para una tarjeta nueva o existente. */
export function normalizeAnatomyFields(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const nameEn = source.nombreEn === undefined || source.nombreEn === null ? '' : source.nombreEn;
  if (typeof nameEn !== 'string' || nameEn.length > 120) {
    throw new Error('El nombre en inglés debe ser texto de hasta 120 caracteres.');
  }
  const card = normalizeAnatomyCard({
    nombre: source.nombre,
    nombreEn: nameEn.trim() || 'Tarjeta de repaso',
    region: source.region,
    origen: source.origen === undefined || source.origen === '' ? 'Sin especificar' : source.origen,
    insercion: source.insercion === undefined || source.insercion === '' ? 'Sin especificar' : source.insercion,
    funcion: source.funcion === undefined || source.funcion === '' ? 'Sin especificar' : source.funcion,
    imagen: typeof source.imagen === 'string' ? source.imagen : '',
    grupoApp: source.grupoApp || 'General'
  }, 'anatomia-temporal');
  const { nombre, nombreEn: normalizedNameEn, region, origen, insercion, funcion, imagen } = card;
  return { nombre, nombreEn: normalizedNameEn, region, origen, insercion, funcion, imagen };
}

/** Crea una tarjeta propia con identificador y grupo de ejercicios coherentes. */
export function createAnatomyCard(input, id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('El identificador de la tarjeta anatómica no es válido.');
  }
  return {
    id,
    esPersonalizada: true,
    grupoApp: 'General',
    ...normalizeAnatomyFields(input)
  };
}

/** Valida el estado de estudio de cada músculo y conserva solo estados conocidos. */
export function readAnatomyProgress(value) {
  if (value === undefined || value === null) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('El progreso anatómico no contiene un objeto válido.');
  }
  const progress = {};
  Object.entries(value).forEach(([id, status]) => {
    if (!id) throw new Error('El progreso anatómico contiene un identificador no válido.');
    if (status !== 'dominado' && status !== 'repasar') {
      throw new Error('El estado de estudio anatómico no es válido.');
    }
    progress[id] = status;
  });
  return progress;
}

/** Valida una lista de tarjetas antes de fusionarla con las entradas base. */
function readCardList(value, field) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error(`El campo local "${field}" no contiene una lista válida.`);
  return value.map((card, index) => {
    try {
      return normalizeAnatomyCard(card);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`La tarjeta ${index + 1} de "${field}" no es válida: ${detail}`);
    }
  });
}

/** Valida la lista local de identificadores ocultos y elimina duplicados. */
function readIdList(value, field) {
  if (value === undefined || value === null) return new Set();
  if (!Array.isArray(value)) throw new Error(`El campo local "${field}" no contiene una lista válida.`);
  const ids = value.map((id) => {
    if ((typeof id !== 'string' && typeof id !== 'number') || !String(id).trim()) {
      throw new Error(`El campo local "${field}" contiene un identificador no válido.`);
    }
    return String(id);
  });
  return new Set(ids);
}

/** Valida el mapa local de ediciones sin perder sus claves adicionales. */
function readObjectMap(value, field) {
  if (value === undefined || value === null) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`El campo local "${field}" no contiene un objeto válido.`);
  }
  Object.entries(value).forEach(([id, record]) => {
    if (!id || !record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error(`El campo local "${field}" contiene un registro no válido.`);
    }
  });
  return value;
}

/** Valida que el mapa local de imágenes contenga referencias de texto. */
function readStringMap(value, field) {
  if (value === undefined || value === null) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`El campo local "${field}" no contiene un objeto válido.`);
  }
  Object.entries(value).forEach(([id, image]) => {
    if (!id || typeof image !== 'string') {
      throw new Error(`El campo local "${field}" contiene una imagen no válida.`);
    }
  });
  return value;
}
