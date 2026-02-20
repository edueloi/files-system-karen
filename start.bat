@echo off
REM Script para iniciar o back-end e o front-end juntos

REM Ativa Node.js 22 com nvs e nvm
call nvs use 22
call nvm use 22

REM Inicia o back-end
start cmd /k "cd back && npm run dev"

REM Inicia o front-end
start cmd /k "cd front && npm run dev"

REM Mensagem final

echo Serviços iniciados. Feche esta janela.
pause
