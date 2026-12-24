<?php
/* Pohjolan Valtiaat (valtiaat/): Markuksen erillinen viikinkistrategiapeli, staattinen PWA lisäosan kansiossa (12.10).
   Samoin kuin Taajuus: lyhyt osoite https://suorni.fi/?valtiaat=1 ohjaa pelin omaan osoitteeseen. Peli ei käytä palvelimen rajapintoja, tallennus on selaimessa (localStorage). */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_valtiaat_url() {
	$u = wp_upload_dir( null, false );
	if ( ! empty( $u['basedir'] ) && file_exists( $u['basedir'] . '/pohjolan-valtiaat/index.html' ) ) { return trailingslashit( $u['baseurl'] ) . 'pohjolan-valtiaat/index.html'; }
	if ( file_exists( dirname( __FILE__ ) . '/valtiaat/index.html' ) ) { return plugins_url( 'valtiaat/index.html', dirname( __FILE__ ) . '/suorni-soitin.php' ); }
	return trailingslashit( $u['baseurl'] ) . 'pohjolan-valtiaat/index.html';
}
add_action( 'template_redirect', function () {
	if ( ! isset( $_GET['valtiaat'] ) && ! isset( $_GET['pohjolan-valtiaat'] ) ) { return; }
	$q = isset( $_GET['src'] ) ? sanitize_key( wp_unslash( $_GET['src'] ) ) : '';
	wp_redirect( suorni_valtiaat_url() . ( '' !== $q ? '?src=' . $q : '' ), 302 );
	exit;
}, 1 );
/* Siisti osoite https://suorni.fi/pohjolan-valtiaat/ (13.2): sivuston kestolinkit ovat tavalliset, joten luodaan oikea kansio sivuston juureen, jonka index.php ohjaa peliin.
   Kansio luodaan kerran per versio ylläpidossa; jos juuri ei ole kirjoitettavissa, käytetään lyhyttä osoitetta ?valtiaat=1. */
function suorni_valtiaat_dir() { return trailingslashit( ABSPATH ) . 'pohjolan-valtiaat'; }
function suorni_valtiaat_pretty() { return file_exists( suorni_valtiaat_dir() . '/index.html' ); }
add_action( 'admin_init', function () {
	if ( get_option( 'suorni_valtiaat_dir' ) === SUORNI_VER . '|' . suorni_valtiaat_url() ) { return; }
	$d = suorni_valtiaat_dir();
	$ok = ( is_dir( $d ) || @wp_mkdir_p( $d ) );
	if ( $ok ) {
		/* 13.3: staattinen HTML (palvelin esti kansion index.php:n); aiempi index.php poistetaan, koska se on tämän lisäosan oma tiedosto */
		if ( file_exists( $d . '/index.php' ) ) { @unlink( $d . '/index.php' ); }
		$u = esc_url( suorni_valtiaat_url() );
		$html = '<!DOCTYPE html><html lang="fi"><head><meta charset="utf-8"><title>Pohjolan Valtiaat</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=' . $u . '"><script>location.replace(' . wp_json_encode( suorni_valtiaat_url() ) . '+location.search+location.hash);</script></head><body><p><a href="' . $u . '">Avaa Pohjolan Valtiaat</a></p></body></html>';
		$ok = false !== @file_put_contents( $d . '/index.html', $html );
		@chmod( $d, 0755 ); @chmod( $d . '/index.html', 0644 );
		/* Kauniin osoitteen käyttö vain, jos palvelin oikeasti palauttaa sen (13.4) */
		$r = wp_remote_get( home_url( '/pohjolan-valtiaat/' ), array( 'timeout' => 6, 'redirection' => 0 ) );
		update_option( 'suorni_valtiaat_ok', ( ! is_wp_error( $r ) && 200 === (int) wp_remote_retrieve_response_code( $r ) ) ? '1' : '0', false );
	}
	update_option( 'suorni_valtiaat_dir', SUORNI_VER . '|' . suorni_valtiaat_url(), false );
} );
/* Etusivun kortti (tyylit tulevat Taajuus-kortin yhteydessä: .rpeli) */
function suorni_valtiaat_html() {
	$u = ( suorni_valtiaat_pretty() && '1' === (string) get_option( 'suorni_valtiaat_ok', '' ) ) ? esc_url( home_url( '/pohjolan-valtiaat/?src=sivu' ) ) : esc_url( add_query_arg( array( 'valtiaat' => '1', 'src' => 'sivu' ), home_url( '/' ) ) );
	return '<section class="rpeli"><div class="rpi"><img src="' . esc_url( preg_replace( '#index\\.html$#', 'kuvake-192.png', suorni_valtiaat_url() ) ) . '" alt="" width="56" height="56" loading="lazy"></div>'
		. '<div class="rpt"><b>⚔️ Pohjolan Valtiaat – viikinkistrategiapeli</b><span>Rakenna kylästä valtakunta, kouluta joukkoja ja valloita Pohjola. Peli toimii selaimessa ja sen voi lisätä kotinäkymään omaksi sovelluksekseen.</span>'
		. '<a class="rpb" href="' . $u . '">Pelaa →</a></div></section>';
}

/* ---------- Pelin haku GitHubista (13.5) ----------
   Peli haetaan julkisesta repostosta (oletus Gebardi/pohjolan-valtiaat-paivitys, haara main): paivitys.json listaa tiedostot ja niiden SHA-256-tiivisteet.
   Muuttuneet tiedostot ladataan wp-content/uploads/pohjolan-valtiaat/-kansioon, tiiviste tarkistetaan ennen tallennusta. Kunnes haku on onnistunut, käytetään lisäosan mukana tullutta kopiota. */
function suorni_valtiaat_base() { $u = wp_upload_dir( null, false ); return $u['basedir'] . '/pohjolan-valtiaat'; }
function suorni_valtiaat_repo() {
	$r = (string) get_option( 'suorni_valtiaat_repo', 'Gebardi/pohjolan-valtiaat-paivitys' );
	return preg_match( '#^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$#', $r ) ? $r : 'Gebardi/pohjolan-valtiaat-paivitys';
}
function suorni_valtiaat_okname( $n ) {
	return is_string( $n ) && preg_match( '#^[A-Za-z0-9_][A-Za-z0-9_./-]{0,120}$#', $n ) && false === strpos( $n, '..' ) && false === strpos( $n, '//' ) && false === strpos( $n, '/.' ) && ! preg_match( '/\\.(php|phtml|phar|pl|cgi|sh|htaccess)/i', $n )
		&& preg_match( '/\.(html|js|json|css|webmanifest|webp|jpg|jpeg|png|svg|mp3|mp4|woff2|txt)$/i', $n );
}
function suorni_valtiaat_sync( $budget = 40 ) {
	$t0 = time();
	if ( get_transient( 'suorni_valtiaat_lock' ) ) { return 'kesken'; }
	set_transient( 'suorni_valtiaat_lock', 1, 120 );
	$res = suorni_valtiaat_sync_run( $t0, $budget );
	delete_transient( 'suorni_valtiaat_lock' );
	update_option( 'suorni_valtiaat_syncres', wp_date( 'j.n. H:i' ) . ' ' . $res, false );
	return $res;
}
function suorni_valtiaat_sync_run( $t0, $budget ) {
	/* 13.8: haetaan ensin main-haaran uusimman commitin tunniste ja ladataan paivitys.json sekä kaikki tiedostot sen kautta, jolloin kaikki ovat varmasti samaa versiota (raw-osoitteen main-haara on välimuistissa noin 5 min). */
	$ref = 'main';
	$ap = wp_remote_get( 'https://api.github.com/repos/' . suorni_valtiaat_repo() . '/commits/main', array( 'timeout' => 10, 'headers' => array( 'Accept' => 'application/vnd.github+json', 'User-Agent' => 'SuorniRadio' ) ) );
	if ( ! is_wp_error( $ap ) && 200 === (int) wp_remote_retrieve_response_code( $ap ) ) {
		$aj = json_decode( (string) wp_remote_retrieve_body( $ap ), true );
		if ( is_array( $aj ) && isset( $aj['sha'] ) && preg_match( '/^[a-f0-9]{40}$/', (string) $aj['sha'] ) ) { $ref = $aj['sha']; }
	}
	$raw = 'https://raw.githubusercontent.com/' . suorni_valtiaat_repo() . '/' . $ref . '/';
	$r = wp_remote_get( $raw . 'paivitys.json' . ( 'main' === $ref ? '?t=' . time() : '' ), array( 'timeout' => 15 ) );
	if ( is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ) { return 'päivitystietoa ei saatu'; }
	$m = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	if ( ! is_array( $m ) || empty( $m['tiedostot'] ) || ! is_array( $m['tiedostot'] ) || count( $m['tiedostot'] ) > 600 ) { return 'päivitystieto virheellinen'; }
	$base = suorni_valtiaat_base();
	if ( ! is_dir( $base ) && ! wp_mkdir_p( $base ) ) { return 'kansiota ei voi luoda'; }
	$have = get_option( 'suorni_valtiaat_man', array() );
	$have = is_array( $have ) ? $have : array();
	$want = array();
	foreach ( $m['tiedostot'] as $f ) {
		if ( is_array( $f ) && 2 === count( $f ) && suorni_valtiaat_okname( $f[0] ) && preg_match( '/^[a-f0-9]{64}$/', (string) $f[1] ) ) { $want[ $f[0] ] = $f[1]; }
	}
	if ( ! isset( $want['index.html'] ) ) { return 'index.html puuttuu päivityksestä'; }
	$todo = array();
	foreach ( $want as $n => $h ) { if ( ! isset( $have[ $n ] ) || $have[ $n ] !== $h || ! file_exists( $base . '/' . $n ) ) { $todo[] = $n; } }
	/* Järjestys: kuvat ja äänet ensin, sitten skriptit ja tyylit, aivan viimeisenä index.html. Sivu vaihtuu vasta, kun kaikki muu on ladattu ja tarkistettu. */
	$rank = function ( $n ) { if ( 'index.html' === $n ) { return 3; } return preg_match( '/\\.(html|js|json|css|webmanifest)$/', $n ) ? 2 : 1; };
	usort( $todo, function ( $a, $b ) use ( $rank ) { $x = $rank( $a ); $y = $rank( $b ); return $x === $y ? strcmp( $a, $b ) : $x - $y; } );
	$done = 0; $fail = 0; $lastfail = '';
	foreach ( $todo as $n ) {
		if ( time() - $t0 > $budget ) { break; }
		if ( 'index.html' === $n && $fail > 0 ) { break; }
		if ( 'index.html' === $n && $done < count( $todo ) - 1 ) { break; }
		$url = ! empty( $m['suora'] ) ? $raw . $n : $raw . 't/' . $want[ $n ];
		$url .= '?v=' . substr( $want[ $n ], 0, 12 );
		$tmp = wp_tempnam( $n );
		$d = wp_remote_get( str_replace( ' ', '%20', $url ), array( 'timeout' => 30, 'stream' => true, 'filename' => $tmp, 'limit_response_size' => 60 * MB_IN_BYTES ) );
		if ( is_wp_error( $d ) || 200 !== (int) wp_remote_retrieve_response_code( $d ) || hash_file( 'sha256', $tmp ) !== $want[ $n ] ) { @unlink( $tmp ); $fail++; $lastfail = $n; continue; }
		$dest = $base . '/' . $n;
		wp_mkdir_p( dirname( $dest ) );
		if ( @rename( $tmp, $dest ) || ( @copy( $tmp, $dest ) && @unlink( $tmp ) ) ) { @chmod( $dest, 0644 ); $have[ $n ] = $want[ $n ]; $done++; } else { @unlink( $tmp ); $fail++; }
	}
	/* poistetut tiedostot pois (vain ne, jotka itse olemme aiemmin tuoneet) */
	foreach ( $have as $n => $h ) { if ( ! isset( $want[ $n ] ) ) { @unlink( $base . '/' . $n ); unset( $have[ $n ] ); } }
	update_option( 'suorni_valtiaat_man', $have, false );
	$left = count( $todo ) - $done;
	if ( $fail > 0 ) {
		/* Uusi yritys 10 min päästä; virhe näytetään vasta kolmannen peräkkäisen epäonnistumisen jälkeen. Vanha versio pysyy käytössä. */
		$n = (int) get_option( 'suorni_valtiaat_fails', 0 ) + 1;
		update_option( 'suorni_valtiaat_fails', $n, false );
		if ( $n >= 3 ) { update_option( 'suorni_valtiaat_err', wp_date( 'j.n. H:i' ) . ' tiedosto ' . $lastfail . ' ei latautunut tai tiiviste ei täsmää (' . $n . ' yritystä)', false ); }
		elseif ( ! wp_next_scheduled( 'suorni_valtiaat_retry' ) ) { wp_schedule_single_event( time() + 600, 'suorni_valtiaat_retry' ); }
	}
	if ( 0 === $left ) {
		update_option( 'suorni_valtiaat_fails', 0, false );
		if ( ! file_exists( $base . '/.htaccess' ) ) { @file_put_contents( $base . '/.htaccess', "DirectoryIndex index.html\nAddType application/manifest+json .webmanifest\nAddType image/webp .webp\nAddType video/mp4 .mp4\nAddType audio/mpeg .mp3\nAddType font/woff2 .woff2\n<IfModule mod_headers.c>\n<FilesMatch \"\\.(html|js|json|webmanifest)$\">\nHeader set Cache-Control \"no-cache\"\n</FilesMatch>\n</IfModule>\n" ); }
		@file_put_contents( $base . '/paivitys.json', (string) wp_remote_retrieve_body( $r ) );
		delete_option( 'suorni_valtiaat_err' );
		delete_option( 'suorni_valtiaat_dir' );
		update_option( 'suorni_valtiaat_ver', (int) ( isset( $m['versio'] ) ? $m['versio'] : 0 ), false );
		update_option( 'suorni_valtiaat_last', time(), false );
		return 'ajan tasalla, versio ' . (int) ( isset( $m['versio'] ) ? $m['versio'] : 0 ) . ( $done ? ', ladattu ' . $done . ' tiedostoa' : '' );
	}
	return 'kesken: ' . $left . ' tiedostoa jäljellä (ladattu ' . $done . ')';
}
add_action( 'suorni_valtiaat_cron', function () { suorni_valtiaat_sync( 50 ); } );
add_action( 'suorni_valtiaat_retry', function () { suorni_valtiaat_sync( 50 ); } );
add_action( 'init', function () { if ( ! wp_next_scheduled( 'suorni_valtiaat_cron' ) ) { wp_schedule_event( time() + 300, 'hourly', 'suorni_valtiaat_cron' ); } } );
/* Ylläpitäjä voi hakea heti: /wp-admin/?suorni_vs=1 (tulos näkyy optiossa suorni_valtiaat_syncres ja REST-osoitteessa /suorni/v1/valtiaat) */
add_action( 'admin_init', function () {
	if ( isset( $_GET['suorni_vs'] ) && current_user_can( 'manage_options' ) ) { suorni_valtiaat_sync( 40 ); }
} );
add_action( 'rest_api_init', function () {
	register_rest_route( 'suorni/v1', '/valtiaat', array( 'methods' => 'GET', 'callback' => function () {
		return suorni_json( array( 'repo' => suorni_valtiaat_repo(), 'ver' => (int) get_option( 'suorni_valtiaat_ver', 0 ), 'res' => (string) get_option( 'suorni_valtiaat_syncres', '' ), 'url' => suorni_valtiaat_url() ) );
	}, 'permission_callback' => 'suorni_can' ) );
} );

/* Ylläpitosivu: Asetukset > Pohjolan Valtiaat (13.6) */
add_action( 'admin_menu', function () {
	add_options_page( 'Pohjolan Valtiaat', 'Pohjolan Valtiaat', 'manage_options', 'suorni-valtiaat', function () {
		if ( ! current_user_can( 'manage_options' ) ) { return; }
		$msg = '';
		if ( isset( $_POST['suorni_vs_now'] ) && check_admin_referer( 'suorni_vs_now' ) ) { $msg = suorni_valtiaat_sync( 40 ); }
		$ver = (int) get_option( 'suorni_valtiaat_ver', 0 );
		$last = (int) get_option( 'suorni_valtiaat_last', 0 );
		$err = (string) get_option( 'suorni_valtiaat_err', '' );
		echo '<div class="wrap"><h1>Pohjolan Valtiaat</h1>';
		if ( '' !== $msg ) { echo '<div class="notice notice-info"><p>' . esc_html( $msg ) . '</p></div>'; }
		echo '<p>Asennettu pelin versio: <b>' . ( $ver ? (int) $ver : 'ei vielä haettu' ) . '</b><br>Viimeinen onnistunut haku: ' . ( $last ? esc_html( wp_date( 'j.n.Y H:i', $last ) ) : '–' ) . '<br>Viimeisin haun tulos: ' . esc_html( (string) get_option( 'suorni_valtiaat_syncres', '–' ) ) . '<br>Virhe: ' . ( '' !== $err ? '<b>' . esc_html( $err ) . '</b>' : 'ei' ) . '<br>Lähde: ' . esc_html( suorni_valtiaat_repo() ) . ' (haara main). Haku tapahtuu tunnin välein.<br>Osoite: <a href="' . esc_url( home_url( '/pohjolan-valtiaat/' ) ) . '" target="_blank" rel="noopener">' . esc_html( home_url( '/pohjolan-valtiaat/' ) ) . '</a></p>';
		echo '<form method="post">'; wp_nonce_field( 'suorni_vs_now' ); echo '<p><button class="button button-primary" name="suorni_vs_now" value="1">Hae pelin uusin versio nyt</button></p></form></div>';
	} );
} );
