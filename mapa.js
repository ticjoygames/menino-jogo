// Vila: [objeto, x, z, giro em graus, 'rua' se tiver caminho, altura, escala]. x para a direita, z para perto.
export const ITENS=['casa_simples','torre','casa_escada','casa_varanda','loja_vermelha','loja_azul','patio','garagem_pedra','telheiro','celeiro','arco','muro_porta','muro_canto','escada','poco','lanterna','caixa','caixote_feno','pilha_caixotes','barril','tina_feno','barril_deitado','cocho_feno','cocho_x','sacos','fardo_feno','monte_feno','carroca','vaso_vermelho','vaso_marrom','cesta_frutas','cerca_portao'].map(id=>({id,poste:id==='lanterna'?.15:0}));
const cen=(id,x,z,d=0)=>[id,x,z,Math.atan2(-x,-z)*180/Math.PI+d,'rua'];
export const MAPA=[
 ['poco',0,0,20],
 cen('casa_simples',-12,-9),cen('torre',-5.4,-15),cen('casa_escada',5.5,-14.5),cen('casa_varanda',13,-9),cen('loja_vermelha',-14,1.5),cen('loja_azul',14,1.5),cen('patio',-11.5,12.5),cen('garagem_pedra',12.5,12),
 cen('telheiro',-20.5,-5.5),cen('celeiro',21,-6),
 ['arco',0,17.5,180],['muro_porta',0,-20.5,0],['muro_canto',-4.6,18,135],['muro_canto',4.6,18,-45],['muro_canto',-3.9,-21,45],['muro_canto',3.9,-21,-45],
 ['escada',-14.6,6.1,90],
 // praca
 ['lanterna',-3.6,3.4,0,,1.75],['lanterna',3.8,-3.4,180,,1.75],['lanterna',-3,14.6,0,,1.75],['lanterna',3,14.6,180,,1.75],['lanterna',-8.8,-3.4,60,,1.75],['lanterna',8.9,5.4,200,,1.75],
 ['carroca',4.4,4.4,-35],['fardo_feno',6.1,3,20],['caixa',-4.6,-3.4,12],['caixa',-5.5,-3.9,-20],['barril',-5.1,-2.4,0],['vaso_vermelho',-1.9,-1.7,0],['vaso_marrom',2,1.6,0],
 // lojas
 ['cesta_frutas',-11.1,.1,80],['cesta_frutas',-11.2,2.9,100],['sacos',-11.3,3.9,95],['caixote_feno',-11,-1.1,85],
 ['cesta_frutas',11.4,3.3,-90],['vaso_vermelho',11.5,-.6,0],['vaso_marrom',11.9,-1.3,0],['sacos',11.6,4.1,-70],
 // cantos
 ['pilha_caixotes',-17.2,-3,70],['barril',-17.5,-8.2,0],['barril_deitado',-9.6,-12.2,30],['barril',-8.5,-11.8,0],['caixa',9.1,-11.7,15],['pilha_caixotes',9.6,-13.2,-30],
 ['barril',8.3,8.9,0],['barril_deitado',7.6,10.1,70],['caixa',16.4,8.2,30],['vaso_vermelho',-7.7,9.4,0],['vaso_marrom',-8.3,8.8,0],['tina_feno',-15.6,-5.6,0],
 // curral ao lado do celeiro
 ['cerca_portao',18.2,-1.2,-90],['cerca_portao',19.7,.4,0],['cerca_portao',22.6,.4,0],['cerca_portao',24.1,-1.1,-90],
 ['cocho_feno',21.2,-.4,0],['cocho_x',22.8,-1.4,70],['monte_feno',19.6,-1.6,0],['tina_feno',17,-4.5,0],['fardo_feno',17.2,-8.4,40],['fardo_feno',18,-10.2,10],['caixote_feno',24.3,-4,0],
 ['cocho_feno',-20.3,-5,75],['monte_feno',-22,-4.4,0],['fardo_feno',-19.2,-7,60],['cocho_x',-20.6,-8.6,0]
];
export const ESTRELAS=[[0,8],[2.6,-1.6],[-4.6,-3.4],[4.4,4.4],[0,17.5,2],[0,-20.5,1.5],[-9,-7],[-3.7,-11],[-9.6,2],[10,.8],[-8.6,9.6,.7],[8.7,8],[-20.2,-6.6,1.6],[17.6,-5.6],[21.2,-1.6],[-5.6,19],[9,-7],[-17.2,-3],[25,9],[-24,8]];
// estrelas no alto: preenchidas a partir da posicao dos predios
export const LOCAIS=[['casa_escada',1.75,-.35,3.6],['casa_escada',-1,-.95,3.6],['escada',.98,0,3],['telheiro',1.2,0,9],['loja_vermelha',0,-.35,9]];
