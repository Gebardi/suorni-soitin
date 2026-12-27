<?php
/* Asemasivun rakenne soittimen ympärille: valikko, ohjelmaopas, juontajakortit ja alatunniste (9.64) */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* "ma–pe", "joka päivä", "ma, ke, la" */
function suorni_station_days( $days ) {
	$n = array( 1 => 'ma', 2 => 'ti', 3 => 'ke', 4 => 'to', 5 => 'pe', 6 => 'la', 7 => 'su' );
	$d = array_values( array_unique( array_map( 'intval', (array) $days ) ) );
	sort( $d );
	if ( count( $d ) >= 7 ) { return 'joka päivä'; }
	if ( ! $d ) { return ''; }
	$groups = array();
	$start  = $d[0];
	$prev   = $d[0];
	for ( $i = 1; $i <= count( $d ); $i++ ) {
		if ( $i < count( $d ) && $d[ $i ] === $prev + 1 ) { $prev = $d[ $i ]; continue; }
		$groups[] = ( $prev - $start >= 2 ) ? $n[ $start ] . '–' . $n[ $prev ] : implode( ', ', array_map( function ( $x ) use ( $n ) { return $n[ $x ]; }, range( $start, $prev ) ) );
		if ( $i < count( $d ) ) { $start = $d[ $i ]; $prev = $d[ $i ]; }
	}
	return implode( ', ', $groups );
}
function suorni_station_time( $t ) {
	return ( '24:00' === $t ) ? '00:00' : (string) $t;
}
/* Ohjelmat aloitusajan mukaan */
function suorni_station_progs() {
	$cfg = suorni_radio_cfg();
	$p   = $cfg['programs'];
	usort( $p, function ( $a, $b ) { return strcmp( $a['from'], $b['from'] ); } );
	return $p;
}
/* Lisäosan mukana tulevat oletuskuvakkeet (Aino, Sanni, Eino, Unto): ensin juontajan nimen, sitten ohjelman tunnuksen mukaan */
function suorni_station_default_art( $p ) {
	$map  = array( 'aino' => 'aino', 'sanni' => 'sanni', 'eino' => 'eino', 'unto' => 'unto', 'aamu' => 'aino', 'paiva' => 'sanni', 'ilta' => 'eino', 'yo' => 'unto' );
	$keys = array( sanitize_key( suorni_station_plain( (string) $p['host'] ) ), sanitize_key( (string) $p['id'] ) );
	foreach ( $keys as $k ) {
		if ( '' !== $k && isset( $map[ $k ] ) ) { return plugins_url( 'pwa/hosts/' . $map[ $k ] . '.svg', __FILE__ ); }
	}
	return '';
}
function suorni_station_plain( $s ) {
	return function_exists( 'remove_accents' ) ? remove_accents( $s ) : $s;
}
/* Kuva tai värikortti, jossa nimikirjain. Rikkinäinen kuva poistuu ja kortti jää. */
function suorni_station_avatar( $p, $cls = 'gav' ) {
	$name = '' !== $p['host'] ? $p['host'] : $p['name'];
	$h    = abs( crc32( (string) $p['id'] ) ) % 360;
	$ini  = mb_strtoupper( mb_substr( $name, 0, 1 ) );
	$out  = '<span class="' . esc_attr( $cls ) . '" style="--h:' . (int) $h . '" aria-hidden="true"><b>' . esc_html( $ini ) . '</b>';
	if ( '' !== $p['img'] ) { $out .= '<img src="' . esc_url( $p['img'] ) . '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">'; }
	else {
		$d = suorni_station_default_art( $p );
		if ( '' !== $d ) { $out .= '<img class="gdf" src="' . esc_url( $d ) . '" alt="" loading="lazy" onerror="this.remove()">'; }
	}
	return $out . '</span>';
}
function suorni_station_nav( $cfg ) {
	$h  = '<nav class="rnav" aria-label="Sivun osiot">';
	$h .= '<a href="#sr-kuuntele">' . suorni_ic( 'radio' ) . ' Kuuntele</a>';
	$h .= '<a href="#sr-kuuntele" data-navtop>' . suorni_ic( 'trophy' ) . ' Top 10</a>';
	$h .= '<a href="#sr-ohjelmat">' . suorni_ic( 'calendar' ) . ' Ohjelmat</a>';
	if ( suorni_station_has_hosts() ) { $h .= '<a href="#sr-juontajat">' . suorni_ic( 'mic' ) . ' Juontajat</a>'; }
	if ( ! empty( $cfg['chat'] ) ) { $h .= '<a href="#sr-chat">' . suorni_ic( 'chat' ) . ' Chat</a>'; }
	$h .= '<a href="#sr-yhteys">' . suorni_ic( 'mail' ) . ' Yhteystiedot</a>';
	return $h . '</nav>';
}
function suorni_station_has_hosts() {
	foreach ( suorni_station_progs() as $p ) {
		if ( '' !== $p['host'] || '' !== $p['img'] ) { return true; }
	}
	return false;
}
/* Ohjelmaopas */
function suorni_station_guide() {
	$h  = '<details class="rsec rdd" id="sr-ohjelmat"><summary><h3 id="sr-oh">' . suorni_ic( 'calendar' ) . ' Ohjelmaopas</h3></summary><ul class="rgd">';
	foreach ( suorni_station_progs() as $p ) {
		$who = '' !== $p['host'] ? ' <span class="gwho">· ' . esc_html( $p['host'] ) . '</span>' : '';
		$h  .= '<li class="gp" data-gp data-from="' . esc_attr( $p['from'] ) . '" data-to="' . esc_attr( $p['to'] ) . '" data-days="' . esc_attr( implode( ',', $p['days'] ) ) . '">';
		$h  .= '<span class="gt">' . esc_html( suorni_station_time( $p['from'] ) . '–' . suorni_station_time( $p['to'] ) ) . '</span>';
		$h  .= '<span class="gn"><b>' . esc_html( $p['name'] ) . '</b>' . $who . '<small>' . esc_html( suorni_station_days( $p['days'] ) ) . '</small></span>';
		$h  .= '<span class="gnow" hidden>● Nyt</span></li>';
	}
	return $h . '</ul></details>';
}
/* Juontajakortit */
function suorni_station_hosts() {
	if ( ! suorni_station_has_hosts() ) { return ''; }
	$h = '<details class="rsec rdd" id="sr-juontajat"><summary><h3 id="sr-ju">' . suorni_ic( 'mic' ) . ' Juontajat</h3></summary><div class="rhs">';
	foreach ( suorni_station_progs() as $p ) {
		if ( '' === $p['host'] && '' === $p['img'] ) { continue; }
		$h .= '<article class="hc" data-pn="' . esc_attr( $p['name'] ) . '" data-gp data-from="' . esc_attr( $p['from'] ) . '" data-to="' . esc_attr( $p['to'] ) . '" data-days="' . esc_attr( implode( ',', $p['days'] ) ) . '">';
		$h .= suorni_station_avatar( $p );
		$h .= '<div class="hb"><h4>' . esc_html( '' !== $p['host'] ? $p['host'] : $p['name'] ) . ' <span class="gnow" hidden>● Nyt</span></h4>';
		$h .= '<p class="hp">' . esc_html( $p['name'] ) . ' · klo ' . esc_html( suorni_station_time( $p['from'] ) . '–' . suorni_station_time( $p['to'] ) ) . ' · ' . esc_html( suorni_station_days( $p['days'] ) ) . '</p>';
		if ( '' !== $p['blurb'] ) { $h .= '<p class="hd">' . esc_html( $p['blurb'] ) . '</p>'; }
		$h .= '</div></article>';
	}
	return $h . '</div></details>';
}
/* Alatunniste */
function suorni_flag() {
	return '<svg class="flag" viewBox="0 0 18 11" aria-hidden="true" focusable="false"><rect width="18" height="11" fill="#fff"/><path d="M5 0h3v11H5zM0 4h18v3H0z" fill="#003580"/></svg>';
}
/* Pelilinkit alatunnisteessa (13.9): näytetään vasta kun /viikinkimurhat/ vastaa oikeasti (tarkistus välimuistissa, 30 min / 12 h). */
function suorni_games_ok() {
	$c = get_transient( 'suorni_games_ok' );
	if ( false !== $c ) { return '1' === $c; }
	$r = wp_remote_get( home_url( '/viikinkimurhat/' ), array( 'timeout' => 5, 'redirection' => 0 ) );
	$code = is_wp_error( $r ) ? 0 : (int) wp_remote_retrieve_response_code( $r );
	$ok = ( $code >= 200 && $code < 400 );
	set_transient( 'suorni_games_ok', $ok ? '1' : '0', $ok ? 12 * HOUR_IN_SECONDS : 30 * MINUTE_IN_SECONDS );
	return $ok;
}
function suorni_station_footer( $cfg ) {
	$s  = suorni_social_cfg();
	$h  = '<footer class="rft" id="sr-yhteys"><div class="rfa"><h3>' . esc_html( $cfg['name'] ) . '</h3><p>' . esc_html( $s['about'] ) . '</p></div>';
	$h .= '<div class="rfb"><h4>Yhteystiedot</h4><ul>';
	if ( '' !== $s['contact'] ) { $h .= '<li><a href="mailto:' . esc_attr( $s['contact'] ) . '">' . suorni_ic( 'mail' ) . ' ' . esc_html( $s['contact'] ) . '</a></li>'; }
	if ( '' !== $s['ig'] ) { $h .= '<li><a href="' . esc_url( $s['ig'] ) . '" target="_blank" rel="noopener">' . suorni_ic( 'instagram' ) . ' Instagram</a></li>'; }
	if ( '' !== $s['tt'] ) { $h .= '<li><a href="' . esc_url( $s['tt'] ) . '" target="_blank" rel="noopener">' . suorni_ic( 'tiktok' ) . ' TikTok</a></li>'; }
	if ( $s['promo_on'] && '' !== $s['promo_url'] ) { $h .= '<li><a href="' . esc_url( $s['promo_url'], array( 'http', 'https', 'mailto' ) ) . '">' . suorni_ic( 'megaphone' ) . ' Mainosta radiossa</a></li>'; }
	if ( function_exists( 'suorni_home_games' ) && suorni_home_games() ) { $h .= '<li><a href="' . esc_url( home_url( '/' ) ) . '">' . suorni_ic( 'megaphone' ) . ' Suorni Games – pelit</a></li>'; }
	$pp = function_exists( 'get_privacy_policy_url' ) ? get_privacy_policy_url() : '';
	if ( '' !== $pp ) { $h .= '<li><a href="' . esc_url( $pp ) . '">' . suorni_ic( 'lock' ) . ' Tietosuoja</a></li>'; }
	$h .= '</ul></div><div class="rfc">' . suorni_flag() . ' ' . esc_html( $cfg['name'] ) . ' – musiikkia Suomesta, Suomen yössä<br><small>© ' . esc_html( wp_date( 'Y' ) ) . ' ' . esc_html( $cfg['name'] ) . '</small>'
		. '<br><small>Suorni Radio ja Suorni Games, Reinikka Yhtiöt Ky'
		. ( suorni_games_ok() ? ' · <a href="' . esc_url( home_url( '/viikinkimurhat/' ) ) . '">Viikinkimurhat</a> · <a href="' . esc_url( home_url( '/viikinkimurhat/?tietosuoja' ) ) . '">Pelin tietosuojaseloste</a>' : '' )
		. '</small></div></footer>';
	return $h;
}

/* Kuha-kirjan mainosbanneri (11.1): soittimen alla, ohjelmaoppaan yläpuolella */
function suorni_kuha_banner() {
	$u  = plugins_url( 'pwa/', __FILE__ );
	$w  = esc_url( $u . 'kuha-banneri-1600x500.webp' );
	$sq = esc_url( $u . 'kuha-banneri-800x800.webp' );
	$fb = esc_url( $u . 'kuha-banneri-800x800.png' );
	$h  = '<aside class="rsp" aria-label="Mainos"><span class="rsp-l">Mainos</span>';
	$h .= '<a class="rsp-a" href="https://www.suomalainen.com/collections/kirjat/products/kuha" target="_blank" rel="sponsored noopener noreferrer">';
	$h .= '<picture><source media="(min-width:720px)" srcset="' . $w . '" type="image/webp"><source srcset="' . $sq . '" type="image/webp">';
	$h .= '<img src="' . $fb . '" width="800" height="800" loading="lazy" decoding="async" alt="Kuha, Markus Reinikka: Kukkumäki-sarjan osa 1. Tilaa kirja nyt."></picture></a></aside>';
	return $h;
}
