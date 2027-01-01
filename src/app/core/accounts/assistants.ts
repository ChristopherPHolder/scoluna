/**
 * The assistants a grown-up can connect, so that they can plan levels and hear about progress by
 * talking (issue #944, docs/architecture/assistants.md). Plain TypeScript: the Worker imports this
 * file too.
 */

/** Where an assistant finds Scoluna: a grown-up pastes `https://scoluna.com/mcp`. */
export const ASSISTANT_PATH = '/mcp';
/** The page where a grown-up signs in and agrees. */
export const CONNECT_PAGE = '/account/connect';
/** The page that says how to connect, and what is connected. */
export const ASSISTANTS_PAGE = '/account/assistants';

/** See the children, their progress and what is planned. */
export const READ_SCOPE = 'scoluna:read';
/** Plan levels and look after groups. */
export const MANAGE_SCOPE = 'scoluna:manage';

export interface Assistant {
  readonly id: string;
  readonly name: string;
  /** Who gets what it reads. */
  readonly company: string;
  /**
   * The web addresses its `client_id` may have. An assistant names itself by a document on its own
   * site, so the address proves who asks; nobody else can connect.
   */
  readonly hosts: readonly string[];
  /** Where its settings for connectors are. */
  readonly settings: string;
}

export const ASSISTANTS: readonly Assistant[] = [
  {
    id: 'claude',
    name: 'Claude',
    company: 'Anthropic',
    hosts: ['claude.ai', 'claude.com'],
    settings: 'https://claude.ai/customize/connectors',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    company: 'OpenAI',
    hosts: ['chatgpt.com'],
    settings: 'https://chatgpt.com/plugins',
  },
];

/** The assistant behind a `client_id`, or undefined for anybody else. */
export function assistantOf(clientId: string | null | undefined): Assistant | undefined {
  if (!clientId || !URL.canParse(clientId)) return undefined;
  const { protocol, hostname, port, username } = new URL(clientId);
  if (protocol !== 'https:' || port || username) return undefined;
  return ASSISTANTS.find(({ hosts }) => hosts.includes(hostname));
}
