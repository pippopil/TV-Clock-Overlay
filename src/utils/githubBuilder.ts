import { GeneratedAndroidFile } from './androidProjectGenerator';

export interface GitHubReleaseResult {
  repoFullName: string;
  repoUrl: string;
  commitSha: string;
  runId?: number;
  runUrl?: string;
  runStatus?: 'queued' | 'in_progress' | 'completed';
  runConclusion?: string | null;
  releaseUrl?: string;
  apkDownloadUrl?: string;
}

const GITHUB_API_BASE = 'https://api.github.com';
const REPO_NAME_REGEX = /^[a-zA-Z0-9._-]{1,100}$/;
const RELEASE_TAG_REGEX = /^[a-zA-Z0-9._-]{1,50}$/;

export function validateRepoName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Укажите название репозитория.';
  }
  if (!REPO_NAME_REGEX.test(trimmed)) {
    return 'Допустимы только латинские буквы, цифры, точка, дефис и подчёркивание.';
  }
  return null;
}

export function validateReleaseTag(tag: string): string | null {
  const trimmed = tag.trim();
  if (!trimmed) return null;
  if (!RELEASE_TAG_REGEX.test(trimmed)) {
    return 'Тег релиза должен содержать только латинские буквы, цифры, точку, дефис или подчёркивание.';
  }
  return null;
}

export function isSafeHttpsUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function buildHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

async function githubFetch<T>(
  path: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${GITHUB_API_BASE}${path}`, {
    ...init,
    headers: {
      ...buildHeaders(token),
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `GitHub API (${res.status})`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) {
        message = `${body.message} (${res.status})`;
      }
    } catch {
      // Ignore JSON parse errors
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function publishAndroidProjectToGitHub(params: {
  token: string;
  repoName: string;
  isPrivate: boolean;
  files: GeneratedAndroidFile[];
  onProgress?: (statusText: string) => void;
}): Promise<GitHubReleaseResult> {
  const cleanToken = params.token.trim();
  const cleanRepo = params.repoName.trim();

  if (!cleanToken) {
    throw new Error('Введите GitHub Personal Access Token.');
  }
  const repoError = validateRepoName(cleanRepo);
  if (repoError) {
    throw new Error(repoError);
  }

  params.onProgress?.('Проверка токена GitHub...');
  const user = await githubFetch<{ login: string }>('/user', cleanToken);
  const owner = user.login;
  const repoFullName = `${owner}/${cleanRepo}`;

  params.onProgress?.(`Подготовка репозитория ${repoFullName}...`);
  let defaultBranch = 'main';
  let repoUrl = `https://github.com/${repoFullName}`;

  try {
    const existing = await githubFetch<{
      default_branch?: string;
      html_url?: string;
    }>(`/repos/${owner}/${cleanRepo}`, cleanToken);
    defaultBranch = existing.default_branch || 'main';
    if (isSafeHttpsUrl(existing.html_url)) {
      repoUrl = existing.html_url;
    }
  } catch {
    const created = await githubFetch<{
      default_branch?: string;
      html_url?: string;
    }>('/user/repos', cleanToken, {
      method: 'POST',
      body: JSON.stringify({
        name: cleanRepo,
        private: params.isPrivate,
        auto_init: true,
        description:
          'TV Clock Overlay for Android TV with Homer Donut visual alerts and GitHub Actions APK release',
      }),
    });
    defaultBranch = created.default_branch || 'main';
    if (isSafeHttpsUrl(created.html_url)) {
      repoUrl = created.html_url;
    }
  }

  // Wait briefly if repo was just initialized with auto_init
  let headSha = '';
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const refData = await githubFetch<{ object: { sha: string } }>(
        `/repos/${owner}/${cleanRepo}/git/ref/heads/${encodeURIComponent(defaultBranch)}`,
        cleanToken
      );
      headSha = refData.object.sha;
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      await sleep(800);
    }
  }

  const headCommit = await githubFetch<{ tree: { sha: string } }>(
    `/repos/${owner}/${cleanRepo}/git/commits/${headSha}`,
    cleanToken
  );

  params.onProgress?.(`Загрузка ${params.files.length} файлов проекта Android TV...`);
  const treeEntries: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }> = [];

  for (const file of params.files) {
    const blob = await githubFetch<{ sha: string }>(
      `/repos/${owner}/${cleanRepo}/git/blobs`,
      cleanToken,
      {
        method: 'POST',
        body: JSON.stringify({
          content: utf8ToBase64(file.content),
          encoding: 'base64',
        }),
      }
    );
    treeEntries.push({
      path: file.path,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  params.onProgress?.('Создание коммита и запуск GitHub Actions...');
  const tree = await githubFetch<{ sha: string }>(
    `/repos/${owner}/${cleanRepo}/git/trees`,
    cleanToken,
    {
      method: 'POST',
      body: JSON.stringify({
        base_tree: headCommit.tree.sha,
        tree: treeEntries,
      }),
    }
  );

  const commit = await githubFetch<{ sha: string }>(
    `/repos/${owner}/${cleanRepo}/git/commits`,
    cleanToken,
    {
      method: 'POST',
      body: JSON.stringify({
        message: 'Add TV Clock Overlay Android TV project and APK release workflow',
        tree: tree.sha,
        parents: [headSha],
      }),
    }
  );

  await githubFetch(
    `/repos/${owner}/${cleanRepo}/git/refs/heads/${encodeURIComponent(defaultBranch)}`,
    cleanToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ sha: commit.sha }),
    }
  );

  return {
    repoFullName,
    repoUrl,
    commitSha: commit.sha,
    runStatus: 'queued',
  };
}

export async function fetchLatestBuildStatus(params: {
  token: string;
  repoFullName: string;
  commitSha?: string;
}): Promise<Partial<GitHubReleaseResult>> {
  const cleanToken = params.token.trim();
  const [owner, repo] = params.repoFullName.split('/');
  if (!owner || !repo) {
    throw new Error('Некорректное имя репозитория.');
  }

  const runsData = await githubFetch<{
    workflow_runs: Array<{
      id: number;
      html_url: string;
      status: 'queued' | 'in_progress' | 'completed';
      conclusion: string | null;
      head_sha: string;
    }>;
  }>(`/repos/${owner}/${repo}/actions/runs?per_page=10`, cleanToken);

  const matchedRun =
    (params.commitSha
      ? runsData.workflow_runs.find((r) => r.head_sha === params.commitSha)
      : undefined) ?? runsData.workflow_runs[0];

  if (!matchedRun) {
    return { runStatus: 'queued' };
  }

  const partial: Partial<GitHubReleaseResult> = {
    runId: matchedRun.id,
    runUrl: isSafeHttpsUrl(matchedRun.html_url) ? matchedRun.html_url : undefined,
    runStatus: matchedRun.status,
    runConclusion: matchedRun.conclusion,
  };

  if (matchedRun.status === 'completed' && matchedRun.conclusion === 'success') {
    try {
      const release = await githubFetch<{
        html_url: string;
        assets: Array<{ name: string; browser_download_url: string }>;
      }>(`/repos/${owner}/${repo}/releases/latest`, cleanToken);

      if (isSafeHttpsUrl(release.html_url)) {
        partial.releaseUrl = release.html_url;
      }
      const apkAsset = release.assets.find((a) => a.name.endsWith('.apk'));
      if (apkAsset && isSafeHttpsUrl(apkAsset.browser_download_url)) {
        partial.apkDownloadUrl = apkAsset.browser_download_url;
      }
    } catch {
      // Release might take a moment to index after workflow completes
    }
  }

  return partial;
}

export async function triggerActionsReleaseDispatch(params: {
  token: string;
  repoName: string;
  releaseTag?: string;
  releaseTitle?: string;
  onProgress?: (statusText: string) => void;
}): Promise<GitHubReleaseResult> {
  const cleanToken = params.token.trim();
  const cleanRepo = params.repoName.trim();
  const cleanTag = (params.releaseTag ?? '').trim();
  const cleanTitle = (params.releaseTitle ?? '').trim();

  if (!cleanToken) {
    throw new Error('Введите GitHub Personal Access Token.');
  }
  const repoError = validateRepoName(cleanRepo);
  if (repoError) {
    throw new Error(repoError);
  }
  const tagError = validateReleaseTag(cleanTag);
  if (tagError) {
    throw new Error(tagError);
  }

  params.onProgress?.('Проверка репозитория и workflow...');
  const user = await githubFetch<{ login: string }>('/user', cleanToken);
  const owner = user.login;
  const repoFullName = `${owner}/${cleanRepo}`;

  const repoInfo = await githubFetch<{
    default_branch?: string;
    html_url?: string;
  }>(`/repos/${owner}/${cleanRepo}`, cleanToken);

  const defaultBranch = repoInfo.default_branch || 'main';
  const repoUrl = isSafeHttpsUrl(repoInfo.html_url)
    ? repoInfo.html_url
    : `https://github.com/${repoFullName}`;

  params.onProgress?.('Запуск workflow Build and Release Android TV APK...');
  await githubFetch<void>(
    `/repos/${owner}/${cleanRepo}/actions/workflows/build-release.yml/dispatches`,
    cleanToken,
    {
      method: 'POST',
      body: JSON.stringify({
        ref: defaultBranch,
        inputs: {
          release_tag: cleanTag,
          release_title: cleanTitle,
        },
      }),
    }
  );

  // Brief pause so the newly dispatched run registers in GitHub Actions API
  await sleep(1500);
  const latest = await fetchLatestBuildStatus({
    token: cleanToken,
    repoFullName,
  });

  return {
    repoFullName,
    repoUrl,
    commitSha: '',
    ...latest,
    runStatus: latest.runStatus ?? 'queued',
  };
}
