// Ficha fixa do elenco. O protagonista e o bone rosa nao mudam de um video para outro.
import { forma } from '/projeto/atuacao.js';
export const chapeu = ctx => {
  forma(ctx, '#fff', g => { g.moveTo(-118, -112); g.lineTo(-92, -222); g.quadraticCurveTo(0, -250, 92, -222); g.lineTo(118, -112); g.quadraticCurveTo(0, -140, -118, -112); g.closePath(); });
  forma(ctx, '#FF6F9F', g => { g.moveTo(-124, -98); g.lineTo(-117, -142); g.quadraticCurveTo(0, -170, 117, -142); g.lineTo(124, -98); g.quadraticCurveTo(0, -128, -124, -98); g.closePath(); });
};
export const TITO = { pele: '#8F5B3B', cabelo: '#25160F', corte: 'curto', roupa: '#FFF4E6', calca: '#3B4A6B', avental: '#FF6F9F', extra: chapeu };
export const MENINO = { pele: '#F0B98D', cabelo: '#8A4522', corte: 'topete', roupa: '#2FB573', calca: '#35508F' };
export const MOCA = { pele: '#F3CBA8', cabelo: '#4A2A1E', corte: 'coque', roupa: '#7B5CF0', calca: '#2F2A55', oculos: true };
export const VOVO = { pele: '#E9BE9E', cabelo: '#F1EDE6', corte: 'careca', roupa: '#4F7CA8', calca: '#44475A', oculos: true, bigode: true };
export const VOVO_JOVEM = { pele: '#E9BE9E', cabelo: '#2A1A12', corte: 'curto', roupa: '#FFF4E6', calca: '#333', bigode: true, avental: '#FF6F9F', extra: chapeu };
