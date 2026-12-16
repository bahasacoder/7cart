import { Octokit } from "@octokit/rest";

export type Target = {
  owner: string;
  repo: string;
  path: string;
  ref?: string;
};

export type ApiResult = {
  content?: string;
  sha?: string;
  htmlUrl?: string;
  commitUrl?: string;
};

export type RequestBody = {
  content?: string;
  patch?: Record<string, unknown>;
  id?: string | number;
  idKey?: "id" | "idProduct" | "idItem" | string; // Default otomatis cek idProduct, idItem, dan id
  arrayKey?: string; // Default: "products" jika root berupa { "products": [...] }
  deleteWholeFile?: boolean; // Set true jika ingin menghapus seluruh file JSON
};

class InputError extends Error {}
class AuthenticationError extends Error {}

function parseTarget(input: Target): Target {
  const owner = input.owner.trim();
  const repo = input.repo.trim();
  const path = input.path.trim();
  const ref = input.ref?.trim() ?? "";

  if (!owner || !repo || !path) {
    throw new InputError("Owner, repository, and file path are required.");
  }
  if (!/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo)) {
    throw new InputError("Enter a valid GitHub owner and repository name.");
  }
  if (
    !path.toLowerCase().endsWith(".json") ||
    path.startsWith("/") ||
    path.includes("\\") ||
    path.split("/").some((part) => !part || part === "." || part === "..")
  ) {
    throw new InputError("Enter a repository-relative path to a .json file.");
  }
  if (ref && (/\s/.test(ref) || ref.startsWith("-"))) {
    throw new InputError("Enter a valid branch name.");
  }

  return { owner, repo, path, ...(ref ? { ref } : {}) };
}

function getOctokit(token: string): Octokit {
  if (!token.trim()) {
    throw new AuthenticationError("Enter a GitHub personal access token.");
  }
  return new Octokit({ auth: token.trim() });
}

function encodeBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function decodeBase64(base64: string): string {
  const binary = atob(base64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined) continue;
    if (isPlainObject(value) && isPlainObject(result[key])) {
      result[key] = deepMerge(result[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

// Otomatis mendeteksi array root atau key `products` (atau `arrayKey` kustom)
function resolveTargetArray(
  existingData: unknown,
  arrayKey?: string,
): { list: unknown[]; resolvedKey?: string } {
  if (Array.isArray(existingData)) {
    return { list: existingData };
  }
  if (isPlainObject(existingData)) {
    const keyToUse =
      arrayKey ?? (Array.isArray(existingData.products) ? "products" : undefined);
    if (keyToUse && Array.isArray(existingData[keyToUse])) {
      return { list: existingData[keyToUse] as unknown[], resolvedKey: keyToUse };
    }
  }
  throw new InputError(
    "Target JSON is not an array (and no 'products' or valid arrayKey was found).",
  );
}

// Mencocokkan item berdasarkan `idProduct`, `idItem`, `id`, atau `idKey` kustom
function matchesItemId(
  item: unknown,
  normalizedId: string,
  idKey?: string,
): boolean {
  if (!isPlainObject(item)) return false;
  if (idKey) {
    return item[idKey] !== undefined && String(item[idKey]).trim() === normalizedId;
  }
  const candidate = item.idProduct ?? item.idItem ?? item.id;
  return candidate !== undefined && String(candidate).trim() === normalizedId;
}

function throwMappedError(error: unknown): never {
  if (error instanceof InputError || error instanceof AuthenticationError) {
    throw error;
  }
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
      ? error.status
      : 0;

  if (status === 401 || status === 403) {
    throw new Error(
      "GitHub rejected this token. Check its repository access and Contents permissions.",
    );
  }
  if (status === 404) {
    throw new Error("Repository or file not found, or the token cannot access it.");
  }
  if (status === 409 || status === 422) {
    throw new Error("GitHub could not apply this change. Reload the file and try again.");
  }
  if (status === 429) {
    throw new Error("GitHub rate limit reached. Wait a little and try again.");
  }
  throw new Error("The GitHub request failed. Check the details and try again.");
}

async function fetchCurrentFile(octokit: Octokit, target: Target) {
  const response = await octokit.rest.repos.getContent({
    owner: target.owner,
    repo: target.repo,
    path: target.path,
    ...(target.ref ? { ref: target.ref } : {}),
  });
  const data = response.data;
  if (Array.isArray(data) || data.type !== "file" || typeof data.content !== "string") {
    throw new InputError("The selected path is not a readable file.");
  }
  return {
    content: decodeBase64(data.content),
    sha: data.sha,
    htmlUrl: data.html_url ?? undefined,
  };
}

export async function handleGitHubFileRequest(
  method: "GET" | "PUT" | "PATCH" | "DELETE",
  token: string,
  rawTarget: Target,
  body?: RequestBody,
): Promise<ApiResult> {
  try {
    const target = parseTarget(rawTarget);
    const octokit = getOctokit(token);

    if (method === "GET") {
      return await fetchCurrentFile(octokit, target);
    }

    if (method === "PUT") {
      const content = body?.content;
      if (typeof content !== "string") {
        throw new InputError("Provide the JSON file content as text.");
      }
      if (new TextEncoder().encode(content).length > 1_000_000) {
        throw new InputError("JSON files must be smaller than 1 MB.");
      }
      try {
        JSON.parse(content);
      } catch {
        throw new InputError("The file content must be valid JSON.");
      }

      // Ambil SHA jika file sudah ada; jika belum ada (404), buat file baru
      let existingSha: string | undefined;
      try {
        const current = await fetchCurrentFile(octokit, target);
        existingSha = current.sha;
      } catch (err) {
        const status =
          typeof err === "object" && err !== null && "status" in err ? err.status : 0;
        if (status !== 404) throw err;
      }

      const response = await octokit.rest.repos.createOrUpdateFileContents({
        owner: target.owner,
        repo: target.repo,
        path: target.path,
        ...(target.ref ? { branch: target.ref } : {}),
        message: existingSha ? `Update ${target.path}` : `Create ${target.path}`,
        content: encodeBase64(content),
        ...(existingSha ? { sha: existingSha } : {}),
      });

      return {
        content,
        sha: response.data.content?.sha,
        htmlUrl: response.data.content?.html_url ?? undefined,
        commitUrl: response.data.commit.html_url,
      };
    }

    if (method === "PATCH") {
      let patchData: unknown;
      if (body?.patch !== undefined) {
        patchData = body.patch;
      } else if (typeof body?.content === "string") {
        try {
          patchData = JSON.parse(body.content);
        } catch {
          throw new InputError("The patch content must be valid JSON.");
        }
      } else {
        throw new InputError("Provide a JSON object to patch.");
      }

      if (!isPlainObject(patchData)) {
        throw new InputError("Patch payload must be a JSON object.");
      }

      const current = await fetchCurrentFile(octokit, target);
      let existingData: unknown;
      try {
        existingData = JSON.parse(current.content);
      } catch {
        throw new InputError("The existing GitHub file is not valid JSON.");
      }

      const rawId =
        body?.id ??
        (patchData.idProduct as string | number | undefined) ??
        (patchData.idItem as string | number | undefined) ??
        (patchData.id as string | number | undefined);
      const normalizedId = rawId !== undefined ? String(rawId).trim() : "";
      let updatedData: unknown;

      if (normalizedId !== "") {
        const { list, resolvedKey } = resolveTargetArray(existingData, body?.arrayKey);
        const index = list.findIndex((item) =>
          matchesItemId(item, normalizedId, body?.idKey),
        );

        if (index === -1) {
          throw new InputError(`No item found with id "${normalizedId}".`);
        }

        const mergedItem = deepMerge(list[index] as Record<string, unknown>, patchData);
        const updatedList = [...list];
        updatedList[index] = mergedItem;

        updatedData = resolvedKey
          ? { ...(existingData as Record<string, unknown>), [resolvedKey]: updatedList }
          : updatedList;
      } else {
        if (!isPlainObject(existingData)) {
          throw new InputError(
            "Provide an id to patch an array item, or ensure root JSON is an object.",
          );
        }
        updatedData = deepMerge(existingData, patchData);
      }

      const mergedContent = JSON.stringify(updatedData, null, 2) + "\n";
      if (new TextEncoder().encode(mergedContent).length > 1_000_000) {
        throw new InputError("Resulting JSON file must be smaller than 1 MB.");
      }

      const response = await octokit.rest.repos.createOrUpdateFileContents({
        owner: target.owner,
        repo: target.repo,
        path: target.path,
        ...(target.ref ? { branch: target.ref } : {}),
        message: normalizedId
          ? `Patch item ${normalizedId} in ${target.path}`

          : `Patch ${target.path}`,
        content: encodeBase64(mergedContent),
        sha: current.sha,
      });

      return {
        content: mergedContent,
        sha: response.data.content?.sha,
        htmlUrl: response.data.content?.html_url ?? undefined,
        commitUrl: response.data.commit.html_url,
      };
    }

    if (method === "DELETE") {
      const current = await fetchCurrentFile(octokit, target);

      // Extract ID from body.id, body.patch.id, or JSON body.content
      let rawId: unknown = body?.id ?? body?.patch?.id;
      if (rawId === undefined && typeof body?.content === "string" && body.content.trim()) {
        try {
          const parsedBody = JSON.parse(body.content);
          if (isPlainObject(parsedBody)) {
            rawId = parsedBody.id;
          }
        } catch {
          // Ignore if content is not JSON
        }
      }

      const normalizedId = rawId !== undefined && rawId !== null ? String(rawId).trim() : "";

      if (normalizedId === "") {
        throw new InputError("Provide an item id to delete from the JSON array.");
      }

      let existingData: unknown;
      try {
        existingData = JSON.parse(current.content);
      } catch {
        throw new InputError("The existing GitHub file is not valid JSON.");
      }

      const { list } = resolveTargetArray(existingData, body?.arrayKey);
      const filteredList = list.filter(
        (item) =>
          !(
            isPlainObject(item) &&
            item.id !== undefined &&
            String(item.id).trim() === normalizedId
          ),
      );

      if (filteredList.length === list.length) {
        throw new InputError(`No item found with id "${normalizedId}".`);
      }

      const updatedData = Array.isArray(existingData)
        ? filteredList
        : { ...(existingData as Record<string, unknown>), [body!.arrayKey!]: filteredList };

      const updatedContent = JSON.stringify(updatedData, null, 2) + "\n";
      if (new TextEncoder().encode(updatedContent).length > 1_000_000) {
        throw new InputError("Resulting JSON file must be smaller than 1 MB.");
      }

      const response = await octokit.rest.repos.createOrUpdateFileContents({
        owner: target.owner,
        repo: target.repo,
        path: target.path,
        ...(target.ref ? { branch: target.ref } : {}),
        message: `Delete item ${normalizedId} from ${target.path}`,
        content: encodeBase64(updatedContent),
        sha: current.sha,
      });

      return {
        content: updatedContent,
        sha: response.data.content?.sha,
        htmlUrl: response.data.content?.html_url ?? undefined,
        commitUrl: response.data.commit.html_url,
      };
    }

    // DELETE FILE
    const current = await fetchCurrentFile(octokit, target);
    const response = await octokit.rest.repos.deleteFile({
      owner: target.owner,
      repo: target.repo,
      path: target.path,
      ...(target.ref ? { branch: target.ref } : {}),
      message: `Delete ${target.path}`,
      sha: current.sha,
    });

    return { commitUrl: response.data.commit.html_url };
  } catch (error) {
    throwMappedError(error);
  }
}
