# Gravador Meet Local

Aplicação web estática para gravar uma aba escolhida manualmente pelo usuário — pensada para reuniões no Google Meet. O arquivo WebM é escrito em blocos diretamente no local selecionado no computador; não há backend, banco de dados, upload ou armazenamento remoto.

## Funcionalidades

- Escolha do arquivo antes de abrir a captura de tela.
- Sugestão para selecionar uma aba do navegador e compartilhar o áudio da guia.
- Vídeo WebM com preferência por VP9/Opus e fallback para VP8/Opus.
- Escrita sequencial a cada dois segundos usando a File System Access API, sem manter todos os chunks na RAM.
- Microfone opcional, misturado ao áudio da aba por Web Audio API.
- Pausar, continuar e finalizar com espera da fila de escrita.
- Finalização automática quando o usuário interrompe o compartilhamento no navegador.
- Aviso contra fechamento acidental, cronômetro que desconta as pausas e interface responsiva.

## Tecnologias

- React, TypeScript e Vite
- `MediaDevices.getDisplayMedia()` e `MediaRecorder`
- File System Access API (`showSaveFilePicker`, `FileSystemFileHandle` e `FileSystemWritableFileStream`)
- Web Audio API somente para a mistura opcional de microfone
- Vitest para testes unitários

## Requisitos e navegadores

Use Google Chrome ou Microsoft Edge atualizados em um computador, por HTTPS (ou `localhost` no desenvolvimento). O navegador precisa oferecer captura de tela, MediaRecorder e File System Access API. A aplicação mostra uma tela de incompatibilidade quando algum desses requisitos não existe.

## Instalação e execução

```bash
npm install
npm run dev
```

Para validar e testar:

```bash
npm run test
npm run build
npm run preview
```

## Como gravar uma reunião

1. Informe um nome (opcional), qualidade e se quer incluir o microfone.
2. Clique em **Escolher onde salvar** e confirme um arquivo `.webm`. O navegador não fornece o caminho completo à aplicação.
3. Clique em **Selecionar aba do Meet e iniciar**.
4. No seletor do navegador, escolha **Aba do Chrome**, selecione a aba do Google Meet e marque **Compartilhar áudio da guia**.
5. Não selecione a tela inteira nem a própria aba do gravador. Caso não exista áudio da guia, o aplicativo avisa e permite escolher novamente ou prosseguir sem ele.
6. Durante a gravação, você pode mudar de aba, janela ou abrir programas. Não feche esta página nem a aba do Meet.
7. Use **Finalizar e salvar**. Não haverá um segundo download: o arquivo já está no local escolhido.

O formato final é sempre `.webm`; este projeto não converte para MP4 e não promete suporte nativo a MP4.

## Privacidade e consentimento

Todo processamento e salvamento acontece localmente no navegador e no dispositivo. Nenhum vídeo, áudio ou metadado da gravação é enviado para servidores por esta aplicação. Avise os participantes e obtenha as autorizações necessárias antes de iniciar uma gravação.

## Limitações conhecidas

- O navegador exige gestos explícitos para abrir o seletor de arquivo e a seleção de compartilhamento; o aplicativo não inicia gravações nem seleciona abas automaticamente.
- A aplicação não pode identificar a URL da aba capturada, esconder a captura ou impedir o usuário de encerrar o compartilhamento.
- A qualidade e o codec reais dependem das capacidades do navegador. Há preferência por `video/webm;codecs=vp9,opus`, depois VP8/Opus e WebM genérico.
- Fechar ou atualizar a página pode interromper a gravação. Há um aviso de saída, mas ele não elimina totalmente esse risco.
- Falhas de disco (arquivo em uso, permissão ou espaço) podem impedir a gravação; o app tenta encerrar de forma segura e informa o erro.

## Publicação na Vercel

Como é um frontend estático, basta importar o repositório na Vercel ou executar o deploy pelo seu fluxo habitual. Use:

- Build command: `npm run build`
- Output directory: `dist`

O domínio publicado precisa servir o site em HTTPS para que as APIs de captura possam funcionar.
