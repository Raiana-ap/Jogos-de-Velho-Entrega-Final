export class ErroDeNegocio extends Error {
  constructor(mensagem, status = 409) {
    super(mensagem);
    this.status = status;
  }
}

export class NaoEncontrado extends ErroDeNegocio {
  constructor(mensagem = "Registro não encontrado.") {
    super(mensagem, 404);
  }
}
