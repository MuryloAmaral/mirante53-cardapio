# Mirante 53 — Cardápio

Cardápio estático, responsivo e sem dependências na hospedagem. Todos os pratos estão no próprio HTML. A animação da capa combina uma foto local e camadas SVG; não usa vídeo, áudio ou serviços externos. Ela roda uma vez ao entrar e respeita a preferência de movimento reduzido. As fotos abrem uma ficha com preço, dias de serviço e ingredientes ou acompanhamentos quando constam na carta.

- **Hospedar:** envie o conteúdo de `dist/` para uma hospedagem estática, incluindo `index.html` e a pasta `assets/`. O cardápio não tem botão de download. Para exportar o PDF para impressão em separado, rode `python scripts/print-menu.py`; o arquivo sai em `exports/`.
- **Atualizar:** edite `src/menu.json` (preços em centavos). Em `src/plates.json` ficam a seleção de fotos e a associação de cada foto ao item da carta. Rode `python scripts/build.py` para atualizar o site. Com Pillow, lxml e Node instalados, `python scripts/check.py` verifica a transcrição, os arquivos locais e as âncoras. Para gerar o PDF são necessários ReportLab, Pillow e as fontes definidas no script.
- **Créditos:** o material fornecido pelo cliente é a referência de itens, preços, dias, logo e fotos de pratos. A imagem da capa é editorial.

## QR Code sem internet no salão

O QR Code contém o endereço da página. Para abri-la pela primeira vez quando a conexão externa estiver fora, use a rede Wi-Fi local do restaurante:

1. **No Explorador de Arquivos do computador que ficará ligado:** extraia o ZIP do site em uma pasta só do cardápio.
2. **No PowerShell do Windows, aberto nessa pasta:** com Python instalado, rode `py -m http.server 8080 --bind 0.0.0.0`. Deixe a janela aberta. Esse servidor simples serve para testar ou usar em uma rede local controlada; para operação permanente, prefira um servidor estático configurado no equipamento do restaurante, sem expor a porta na internet.
3. **No PowerShell do Windows:** execute `ipconfig` em outra janela. Use o IPv4 do adaptador que conecta o computador ao roteador. Exemplo de endereço para o QR: `http://192.168.1.50:8080/`. O endereço real é o do restaurante; `127.0.0.1` só abre no próprio computador. Para o QR impresso não vencer, reserve esse IP no roteador.
4. **No navegador do celular, conectado ao Wi-Fi do restaurante:** abra o endereço com os dados móveis desligados. A rede precisa permitir que os clientes alcancem o servidor; algumas redes de convidados isolam os dispositivos. Use uma rede configurada para liberar acesso ao servidor do cardápio.
5. **No Chrome do computador:** abra o endereço local e use o menu de compartilhamento para criar o QR da página. Imprima o QR com uma indicação como “Conecte-se ao Wi-Fi do Mirante e escaneie”. Teste com um celular que ainda não abriu o cardápio e sem conexão do roteador com a internet.

Com Wi-Fi e dados desligados no telefone, um QR de link não consegue entregar este site a um novo visitante. Nesse caso, tenha um cardápio impresso. Para clientes acessarem de fora do restaurante, crie um QR separado para o endereço online público; o link pessoal de revisão pede autenticação.
