function registrar(nivel, mensagem) {
  const linha = `[${new Date().toISOString()}] ${nivel.padEnd(5)} ${mensagem}`;
  if (nivel === "ERRO") console.error(linha);
  else console.log(linha);
}

export const log = {
  info: (mensagem) => registrar("INFO", mensagem),
  erro: (mensagem, erro) => registrar("ERRO", `${mensagem} - ${erro?.stack || erro}`),
};
