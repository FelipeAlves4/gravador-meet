# Gravador Meet Local

Aplicação web estática para gravar uma aba escolhida manualmente pelo usuário — pensada para reuniões no Google Meet. O vídeo WebM é salvo diretamente no local selecionado ou preparado para download no navegador; não há backend, banco de dados, upload ou armazenamento remoto.

## Funcionalidades

- Escolha do modo de salvamento antes de abrir a captura de tela: arquivo direto, armazenamento privado temporário (OPFS) ou memória para vídeos curtos.
- Sugestão para selecionar uma aba do navegador e compartilhar o áudio da guia.
- Vídeo WebM com preferência por VP9/Opus e fallback para VP8/Opus.
- Escrita sequencial a cada dois segundos no modo direto ou OPFS, sem manter todos os chunks na RAM; modo memória alternativo limitado a 256 MiB.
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

Use Brave, Google Chrome ou Microsoft Edge atualizados em um computador, por HTTPS (ou `localhost` no desenvolvimento). A aplicação verifica captura de tela e MediaRecorder sem exigir `showSaveFilePicker`. No Brave, se o seletor de arquivo estiver indisponível, use **Preparar download**. Se OPFS (`navigator.storage.getDirectory` e `createWritable`) estiver indisponível, existe o modo memória para gravações curtas; ao ultrapassar 256 MiB o arquivo não será salvo. Se OPFS falhar em execução, tente uma janela normal ou escolha explicitamente a alternativa em memória. Não é necessário desativar os Shields nem habilitar flags experimentais como parte do fluxo padrão.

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
2. Clique em **Escolher arquivo** (se disponível) ou **Preparar download**. No Brave, prefira download com armazenamento temporário para reuniões longas.
3. Clique em **Selecionar aba do Meet e iniciar**.
4. No seletor do navegador, escolha a opção de aba (Brave, Chrome ou navegador), selecione a aba do Google Meet e marque **Compartilhar áudio da guia/aba**, quando disponível.
5. Não selecione a tela inteira nem a própria aba do gravador. Caso não exista áudio da guia, o aplicativo avisa e permite escolher novamente ou prosseguir sem ele.
6. Durante a gravação, você pode mudar de aba, janela ou abrir programas. Não feche esta página nem a aba do Meet.
7. Use **Finalizar e salvar**. No modo direto, o arquivo fica no local escolhido. Nos modos de download, clique em **Baixar gravação (.webm)** e confirme que o download terminou e o vídeo funciona antes de fechar a página ou iniciar outra gravação.

O formato final é sempre `.webm`; este projeto não converte para MP4 e não promete suporte nativo a MP4.

## Privacidade e consentimento

Todo processamento e salvamento acontece localmente no navegador e no dispositivo. Nenhum vídeo, áudio ou metadado da gravação é enviado para servidores por esta aplicação. Avise os participantes e obtenha as autorizações necessárias antes de iniciar uma gravação.

## Limitações conhecidas

- O armazenamento temporário OPFS está sujeito à quota do navegador. A aplicação remove o arquivo temporário ao iniciar uma nova gravação; se a página for encerrada antes disso, dados temporários podem permanecer até serem apagados nas configurações de armazenamento do site. A aplicação não recupera gravações interrompidas.
- O modo memória usa RAM e é limitado a 256 MiB; prefira OPFS ou salvamento direto para reuniões longas.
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
