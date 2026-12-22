/** Para onde vai um link do menu fora da página inicial: à página própria, se já existe, ou à seção da inicial. */
export const pageFor = (hash: string) => (hash === "#plataforma" ? "/plataforma" : `/${hash}`);
