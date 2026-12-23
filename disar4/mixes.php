<?php
$version = "20261223-170600";
/*
 * mixes.php - keeps the mixes on the website up to date by itself.
 *
 * It reads the two YouTube playlists, writes mixes.json and saves the video pictures in thumbs/.
 * It contacts YouTube at most once per hour, also when something goes wrong.
 * Visitors never load anything from YouTube through this script: the pictures come from this server.
 *
 * Needs: PHP 7.4 or newer with curl or allow_url_fopen, and write permission in this folder.
 * Optional: run "php mixes.php" once per hour with cron. Without cron it runs when somebody visits the site.
 */

const PLAYLISTS = [
    'sunsets'   => ['id' => 'PLbel-BcTV-rIe-vSDzvnnM4rRNf1qmFYY', 'name' => 'SUNSETS'],
    'afterdark' => ['id' => 'PLbel-BcTV-rI96PHmds6WSbwqw-O_WYSk', 'name' => 'AFTER DARK'],
];
const EVERY     = 3600;                      // seconds between two visits to YouTube
const OUT       = __DIR__ . '/mixes.json';
const THUMBS    = __DIR__ . '/thumbs';
const STATE     = __DIR__ . '/thumbs/state.json';
const AGENT     = 'Mozilla/5.0 (compatible; disar.be mixes)';

/** Returns [status, body, etag]. */
function get(string $url, string $etag = ''): array
{
    $headers = ['Accept-Language: en'];
    if ($etag !== '') {
        $headers[] = 'If-None-Match: ' . $etag;
    }
    if (function_exists('curl_init')) {
        $new = '';
        $c = curl_init($url);
        curl_setopt_array($c, [
            CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
            CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 12, CURLOPT_USERAGENT => AGENT, CURLOPT_HTTPHEADER => $headers,
            CURLOPT_HEADERFUNCTION => function ($c, $line) use (&$new) {
                if (stripos($line, 'etag:') === 0) {
                    $new = trim(substr($line, 5));
                }
                return strlen($line);
            },
        ]);
        $body = curl_exec($c);
        $code = (int) curl_getinfo($c, CURLINFO_HTTP_CODE);
        unset($c);
        return [$code, $body === false ? '' : (string) $body, $new];
    }
    $ctx = stream_context_create(['http' => ['timeout' => 12, 'ignore_errors' => true, 'header' => implode("\r\n", $headers), 'user_agent' => AGENT]]);
    $body = @file_get_contents($url, false, $ctx);
    $code = 0;
    $new = '';
    foreach ($http_response_header ?? [] as $line) {
        if (preg_match('~^HTTP/\S+ (\d+)~', $line, $m)) {
            $code = (int) $m[1];
        }
        if (stripos($line, 'etag:') === 0) {
            $new = trim(substr($line, 5));
        }
    }
    return [$code, $body === false ? '' : $body, $new];
}

/** The playlist as [[id, title], ...]. First the feed, then the ordinary playlist page. */
function playlist(string $id): array
{
    $list = [];
    [$code, $xml] = get('https://www.youtube.com/feeds/videos.xml?playlist_id=' . $id);
    if ($code === 200 && preg_match_all('~<entry>.*?<yt:videoId>([\w-]{11})</yt:videoId>.*?<title>(.*?)</title>.*?</entry>~s', $xml, $m, PREG_SET_ORDER)) {
        foreach ($m as $e) {
            $list[$e[1]] = [$e[1], html_entity_decode($e[2], ENT_QUOTES | ENT_XML1, 'UTF-8')];
        }
    }
    if (!$list) {
        [$code, $html] = get('https://www.youtube.com/playlist?list=' . $id . '&hl=en');
        if ($code === 200 && preg_match('~var ytInitialData = (\{.*?\});</script>~s', $html, $m)) {
            $walk = function ($n) use (&$walk, &$list) {
                if (!is_array($n)) {
                    return;
                }
                $v = $n['contentId'] ?? $n['videoId'] ?? null;
                $t = $n['metadata']['lockupMetadataViewModel']['title']['content'] ?? $n['title']['runs'][0]['text'] ?? null;
                if (is_string($v) && is_string($t) && preg_match('~^[\w-]{11}$~', $v)) {
                    $list[$v] = $list[$v] ?? [$v, $t];
                }
                foreach ($n as $x) {
                    $walk($x);
                }
            };
            $walk(json_decode($m[1], true, 512));
        }
    }
    return array_values($list);
}

/** "SUNSETS 2026.05 (Ibiza House Mix) | Real Vinyl Feel" becomes ["2026.05", "Ibiza House Mix. Real Vinyl Feel"]. */
function split_title(string $title, string $name): array
{
    $nr = preg_match('~\b(20\d\d\.\d\d)\b~', $title, $m) ? $m[1] : '';
    $title = preg_replace('~[\x{FE00}-\x{FE0F}\x{200D}]~u', '', $title);         // invisible parts of emoji
    $t = preg_replace('~[^\p{L}\p{N}\p{P}\p{Z}\p{M}+&|=]+~u', ' | ', $title);      // no emoji
    $t = preg_replace('~^\s*' . preg_quote($name, '~') . '\s*~iu', '', $t);
    if ($nr !== '') {
        $t = str_replace($nr, '', $t);
    }
    $t = preg_replace('~\s*(\||//|\s[-–—]+\s)\s*~u', ' | ', $t);
    $t = preg_replace('~[()\[\]]~u', ' | ', $t);
    $parts = array_filter(array_map(function ($p) { return trim($p, " \t-–—,.:"); }, explode('|', $t)), function ($p) { return preg_match('~[\p{L}\p{N}]~u', $p); });
    $text = trim(preg_replace('~\s+~u', ' ', implode('. ', $parts)));
    return [$nr, $text !== '' ? $text : trim($title)];
}

/** Saves the picture on this server and looks if a newer one exists. Returns the address for the page. */
function thumb(string $id, array &$state): string
{
    $file = THUMBS . '/' . $id . '.jpg';
    foreach (['maxresdefault', 'hqdefault'] as $size) {
        $old = is_file($file) && ($state[$id]['size'] ?? '') === $size ? ($state[$id]['etag'] ?? '') : '';
        [$code, $jpg, $etag] = get("https://i.ytimg.com/vi/$id/$size.jpg", $old);
        if ($code === 304) {
            break;
        }
        if ($code === 200 && strlen($jpg) > 2000 && strlen($jpg) < 3000000 && substr($jpg, 0, 3) === "\xFF\xD8\xFF") {
            if (!is_file($file) || md5_file($file) !== md5($jpg)) {
                file_put_contents($file . '.tmp', $jpg);
                rename($file . '.tmp', $file);
            }
            $state[$id] = ['size' => $size, 'etag' => $etag];
            break;
        }
    }
    return is_file($file) ? 'thumbs/' . $id . '.jpg?v=' . substr(md5_file($file), 0, 8) : '';
}

/** One readable line per mix. */
function to_json(array $all): string
{
    $o = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;
    $b = [];
    foreach ($all as $key => $list) {
        $b[] = '  "' . $key . "\": [\n" . implode(",\n", array_map(function ($m) use ($o) { return '    ' . json_encode($m, $o); }, $list)) . "\n  ]";
    }
    return "{\n" . implode(",\n", $b) . "\n}\n";
}

function update(): bool
{
    if (!is_dir(THUMBS) && !@mkdir(THUMBS, 0755)) {
        return false;
    }
    $lock = @fopen(THUMBS . '/lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) {
        return false;                                                            // somebody else is already busy
    }
    $state = json_decode((string) @file_get_contents(STATE), true) ?: [];
    if (time() - ($state['tried'] ?? 0) < EVERY) {
        return false;
    }
    $state['tried'] = time();                                                    // write this first: a failure also counts
    if (@file_put_contents(STATE, json_encode($state)) === false) {
        return false;                                                            // no write permission: then never contact YouTube
    }
    @set_time_limit(180);
    $all = json_decode((string) @file_get_contents(OUT), true) ?: [];
    $new = [];
    $pics = $state['pics'] ?? [];
    foreach (PLAYLISTS as $key => $p) {
        $list = [];
        foreach (playlist($p['id']) as [$id, $title]) {
            if (preg_match('~^(private|deleted) video$~i', $title)) {
                continue;
            }
            [$nr, $text] = split_title($title, $p['name']);
            $list[] = ['nr' => $nr, 'youtube' => 'https://youtu.be/' . $id, 'text' => $text, 'img' => thumb($id, $pics)];
        }
        usort($list, function ($a, $b) { return strnatcmp($b['nr'], $a['nr']); });
        $new[$key] = $list ?: ($all[$key] ?? []);                                // nothing found: keep what we had
    }
    $state['pics'] = $pics;
    file_put_contents(STATE, json_encode($state));
    $json = to_json($new);
    if ($json !== (string) @file_get_contents(OUT)) {
        file_put_contents(OUT . '.tmp', $json);
        rename(OUT . '.tmp', OUT);
    }
    return true;
}

$ran = update();
if (PHP_SAPI === 'cli') {
    echo $ran ? "Updated mixes.json\n" : "Nothing done: the last visit to YouTube was less than an hour ago, or this folder is not writable\n";
    exit;
}
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
echo is_file(OUT) ? file_get_contents(OUT) : '{}';
