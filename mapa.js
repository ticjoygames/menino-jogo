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
 ['cocho_feno',21.2,-1.15,0],['cocho_x',22.9,-2.5,70],['monte_feno',19.6,-1.6,0],['tina_feno',17,-4.5,0],['fardo_feno',17.2,-8.4,40],['fardo_feno',18,-10.2,10],['caixote_feno',24.3,-4,0],
 ['cocho_feno',-20.3,-5,75],['monte_feno',-22,-4.4,0],['fardo_feno',-19.2,-7,60],['cocho_x',-20.6,-8.6,0]
];
export const ESTRELAS=[[0,8],[2.6,-1.6],[-4.6,-3.4],[4.4,4.4],[0,17.5,2],[0,-20.5,1.5],[-9,-7],[-3.7,-11],[-9.6,2],[10,.8],[-8.6,9.6,.7],[8.7,8],[-20.2,-6.6,1.6],[17.6,-5.6],[21.2,-1.15],[-5.6,19],[9,-7],[-17.2,-3],[25,9],[-24,8]];
// estrelas no alto: preenchidas a partir da posicao dos predios
export const LOCAIS=[['casa_escada',1.75,-.35,3.6],['casa_escada',-1,-.95,3.6],['escada',.98,0,3],['telheiro',1.2,0,9],['loja_vermelha',0,-.35,9]];
// noite. Janelas: [x, y, z, para onde aponta x, z], medidas a partir do objeto. Lampadas: [x, y, z]. Varais: de um poste a outro.
export const JANELAS={casa_simples:[[-1.82,1.37,-.16,-1,0],[1.82,1.37,-.26,1,0],[.92,1.22,1.26,0,1]],torre:[[0,3.32,-1.31,0,-1],[-1.18,3.32,-.16,-1,0],[1.18,1.62,-.27,1,0],[1.18,3.32,-.16,1,0],[.05,3.37,.99,0,1]],casa_escada:[[.8,3.32,-2.44,0,-1],[-1,1.32,-2.44,0,-1],[-2.42,1.32,-.62,-1,0],[-.75,3.35,.07,0,1],[-1.75,3.35,.07,0,1],[-.55,1.27,1.2,0,1],[-1.7,1.27,1.2,0,1]],casa_varanda:[[1,3.42,-1.83,0,-1],[2.19,1.52,-.41,1,0],[2.19,3.52,-.41,1,0],[1.1,3.64,1.18,0,1]],loja_vermelha:[[-2.29,1.42,-.42,-1,0],[2.31,1.42,-.42,1,0],[1.26,1.27,.95,0,1]],loja_azul:[[0,3.41,-1.67,0,-1],[-1.36,3.41,-.44,-1,0],[1.36,.95,-.14,1,0],[1.36,1.9,-.84,1,0],[1.36,3.41,-.54,1,0],[.55,3.63,.81,0,1],[-.55,3.63,.81,0,1]],patio:[[-1,1.61,-2.49,0,-1],[1,1.61,-2.49,0,-1],[2.6,1.71,-1.62,1,0],[-1.18,1.41,.13,1,0],[-1.9,1.46,.95,0,1]],garagem_pedra:[[-2.07,1.6,-.35,-1,0],[2.57,1.6,-.35,1,0],[1.97,1.38,1.27,0,1],[-1.47,1.38,1.27,0,1]],celeiro:[[1.63,1.55,-.28,1,0]]};
export const LAMPADAS={lanterna:[[-.7,-.3,0]],casa_varanda:[[-1.62,2.16,.74]],loja_vermelha:[[.43,1.5,1.35]],loja_azul:[[-.68,1.73,1.24]],patio:[[.72,1.51,.85]]};
export const VARAIS=[[0,4],[4,1],[1,5],[5,0],[2,3],[0,2],[3,5]];
