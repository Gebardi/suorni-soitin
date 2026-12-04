<?php
/* Laajennettu nimetön tilasto (12.0): tapahtumat ja karkea sijainti (aikavyöhyke + kieli). Ei evästeitä, ei IP-osoitetta. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_ev_labels() {
	return array(
		'play'  => 'Play-painallukset',
		'chsw'  => 'Kanavan vaihdot',
		'share' => 'Kappaleen jako',
		'vote'  => 'Peukutukset',
		'chat'  => 'Chat-viestit',
		'greet' => 'Terveiset',
		'req'   => 'Kappaletoiveet',
		'sub'   => 'Lähetetyt kappaleet',
	);
}
/* Kirjaa tapahtuman päivän tilastoon (vain laskuri). Palauttaa true, jos kirjattiin. */
function suorni_ev_note( $name ) {
	$name = sanitize_key( (string) $name );
	if ( ! isset( suorni_ev_labels()[ $name ] ) ) { return false; }
	$ua = isset( $_SERVER['HTTP_USER_AGENT'] ) ? (string) $_SERVER['HTTP_USER_AGENT'] : '';
	if ( '' === $ua || preg_match( '/bot|crawl|spider|slurp|curl|wget|headless/i', $ua ) ) { return false; }
	$h  = suorni_client_hash();
	$rk = 'suorni_evr_' . $h;
	$n  = (int) get_transient( $rk );
	if ( $n >= 200 ) { return false; }
	set_transient( $rk, $n + 1, DAY_IN_SECONDS );
	$day = wp_date( 'Ymd' );
	$d   = get_option( 'suorni_rs_' . $day, array() );
	if ( ! is_array( $d ) ) { $d = array(); }
	if ( empty( $d['ev'] ) || ! is_array( $d['ev'] ) ) { $d['ev'] = array(); }
	$d['ev'][ $name ] = (int) ( isset( $d['ev'][ $name ] ) ? $d['ev'][ $name ] : 0 ) + 1;
	update_option( 'suorni_rs_' . $day, $d, false );
	return true;
}
/* Siivoa aikavyöhyke ja kieli (vain tunnisteet, ei vapaata tekstiä) */
function suorni_ev_clean_tz( $v ) {
	$v = substr( (string) $v, 0, 40 );
	return preg_match( '#^[A-Za-z]+(/[A-Za-z0-9_+\-]+){0,2}$#', $v ) ? $v : '';
}
function suorni_ev_clean_lg( $v ) {
	$v = substr( (string) $v, 0, 12 );
	return preg_match( '/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,4})?$/', $v ) ? strtolower( substr( $v, 0, 2 ) ) . ( strlen( $v ) > 3 ? '-' . strtoupper( substr( $v, 3 ) ) : '' ) : '';
}
/* Päivän uusi kuuntelija: lisää aikavyöhyke ja kieli laskureihin (enintään 40 eri arvoa/päivä) */
function suorni_ev_geo( &$d ) {
	$tz = suorni_ev_clean_tz( isset( $_GET['tz'] ) ? wp_unslash( $_GET['tz'] ) : '' );
	$lg = suorni_ev_clean_lg( isset( $_GET['lg'] ) ? wp_unslash( $_GET['lg'] ) : '' );
	foreach ( array( 'tzc' => $tz, 'lgc' => $lg ) as $k => $v ) {
		if ( '' === $v ) { continue; }
		if ( empty( $d[ $k ] ) || ! is_array( $d[ $k ] ) ) { $d[ $k ] = array(); }
		if ( isset( $d[ $k ][ $v ] ) || count( $d[ $k ] ) < 40 ) { $d[ $k ][ $v ] = (int) ( isset( $d[ $k ][ $v ] ) ? $d[ $k ][ $v ] : 0 ) + 1; }
	}
}
/* Yhteenveto ohjaamoon: 7 päivää */
function suorni_ev_summary() {
	$tz = array(); $lg = array(); $ev = array();
	for ( $i = 0; $i < 7; $i++ ) {
		$d = get_option( 'suorni_rs_' . wp_date( 'Ymd', time() - $i * DAY_IN_SECONDS ), array() );
		if ( ! is_array( $d ) ) { continue; }
		foreach ( array( 'tzc' => &$tz, 'lgc' => &$lg, 'ev' => &$ev ) as $k => &$ref ) {
			if ( ! empty( $d[ $k ] ) && is_array( $d[ $k ] ) ) { foreach ( $d[ $k ] as $a => $b ) { $ref[ $a ] = ( isset( $ref[ $a ] ) ? $ref[ $a ] : 0 ) + (int) $b; } }
		}
		unset( $ref );
	}
	arsort( $tz ); arsort( $lg );
	$evl = array();
	foreach ( suorni_ev_labels() as $k => $lab ) { $evl[] = array( $lab, isset( $ev[ $k ] ) ? (int) $ev[ $k ] : 0 ); }
	$conv = function ( $a ) { $o = array(); foreach ( array_slice( $a, 0, 10, true ) as $k => $v ) { $o[] = array( (string) $k, (int) $v ); } return $o; };
	return array( 'tz' => $conv( $tz ), 'lg' => $conv( $lg ), 'ev' => $evl );
}
/* 12.4: kuuntelijoiden peukut kappaleittain ohjaamon tilastoon (ei äänestäjien tiivisteitä) */
function suorni_tvtop_summary() {
	$m = get_option( 'suorni_tvotes', array() );
	if ( ! is_array( $m ) || ! $m ) { return array( 'up' => array(), 'down' => array(), 'n' => 0, 'tot_u' => 0, 'tot_d' => 0 ); }
	$info = array();
	foreach ( suorni_tracks() as $t ) { $info[ (int) $t['id'] ] = array( (string) $t['artist'], (string) $t['title'] ); }
	$rows = array(); $tu = 0; $td = 0;
	foreach ( $m as $id => $x ) {
		if ( ! is_array( $x ) || ! isset( $info[ (int) $id ] ) ) { continue; }
		$u = (int) $x['u']; $d = (int) $x['d'];
		if ( $u + $d < 1 ) { continue; }
		$tu += $u; $td += $d;
		$rows[] = array( 'a' => $info[ (int) $id ][0], 't' => $info[ (int) $id ][1], 'u' => $u, 'd' => $d, 'net' => $u - $d );
	}
	$up = $rows; usort( $up, function ( $a, $b ) { return $b['net'] <=> $a['net'] ?: $b['u'] <=> $a['u']; } );
	$dn = $rows; usort( $dn, function ( $a, $b ) { return $a['net'] <=> $b['net'] ?: $b['d'] <=> $a['d']; } );
	$up = array_values( array_filter( array_slice( $up, 0, 10 ), function ( $r ) { return $r['u'] > 0; } ) );
	$dn = array_values( array_filter( array_slice( $dn, 0, 5 ), function ( $r ) { return $r['d'] > 0 && $r['net'] < 0; } ) );
	return array( 'up' => $up, 'down' => $dn, 'n' => count( $rows ), 'tot_u' => $tu, 'tot_d' => $td );
}
