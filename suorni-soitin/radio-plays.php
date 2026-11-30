<?php
/* Soittotilasto (11.3): mitkä kappaleet ovat soineet, kuinka monta kertaa päivässä, ja mitkä eivät ole soineet lainkaan. Vain ohjaamoon. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_plays_get() {
	$p = get_option( 'suorni_plays', array() );
	if ( ! is_array( $p ) ) { $p = array(); }
	foreach ( array( 'd', 'nm', 'lg' ) as $k ) { if ( ! isset( $p[ $k ] ) || ! is_array( $p[ $k ] ) ) { $p[ $k ] = array(); } }
	if ( empty( $p['since'] ) ) { $p['since'] = time(); }
	return $p;
}
/* Kirjataan alkanut kappale (kutsutaan soittohistorian kirjauksesta, kerran per soittokerta) */
function suorni_plays_note( $it ) {
	if ( empty( $it['id'] ) ) { return; }
	$key = ( ! empty( $it['sub'] ) ? 's' : 't' ) . (int) $it['id'];
	$p   = suorni_plays_get();
	$day = wp_date( 'Y-m-d', (int) $it['start'] );
	if ( ! isset( $p['d'][ $day ] ) ) { $p['d'][ $day ] = array(); }
	$p['d'][ $day ][ $key ] = ( isset( $p['d'][ $day ][ $key ] ) ? (int) $p['d'][ $day ][ $key ] : 0 ) + 1;
	$p['nm'][ $key ] = array( (string) $it['title'], (string) $it['artist'] );
	$p['lg'][] = array( (int) $it['start'], $key, function_exists( 'suorni_ch_cur' ) ? (string) suorni_ch_cur() : '' );
	$p['lg']   = array_slice( $p['lg'], -400 );
	if ( count( $p['d'] ) > 30 ) { ksort( $p['d'] ); $p['d'] = array_slice( $p['d'], -30, null, true ); }
	update_option( 'suorni_plays', $p, false );
}
function suorni_plays_rest() {
	$p     = suorni_plays_get();
	$today = wp_date( 'Y-m-d' );
	$rows  = function ( $days ) use ( $p ) {
		$sum = array();
		foreach ( $days as $d ) { if ( isset( $p['d'][ $d ] ) ) { foreach ( $p['d'][ $d ] as $k => $n ) { $sum[ $k ] = ( isset( $sum[ $k ] ) ? $sum[ $k ] : 0 ) + $n; } } }
		arsort( $sum );
		$out = array();
		foreach ( $sum as $k => $n ) { $nm = isset( $p['nm'][ $k ] ) ? $p['nm'][ $k ] : array( $k, '' ); $out[] = array( 'k' => $k, 't' => $nm[0], 'a' => $nm[1], 'n' => $n ); }
		return $out;
	};
	$week = array();
	for ( $i = 0; $i < 7; $i++ ) { $week[] = wp_date( 'Y-m-d', time() - $i * 86400 ); }
	$played = array();
	foreach ( $rows( $week ) as $r ) { $played[ $r['k'] ] = $r['n']; }
	$never = array();
	foreach ( suorni_view( suorni_tracks(), '' ) as $t ) {
		if ( ! empty( $t['ann'] ) || ! empty( $t['ad'] ) || ! ( $t['dur'] > 0 ) ) { continue; }
		if ( ! isset( $played[ 't' . (int) $t['id'] ] ) ) { $never[] = array( 't' => $t['title'], 'a' => $t['artist'] ); }
	}
	$recent = array();
	foreach ( array_reverse( array_slice( $p['lg'], -100 ) ) as $x ) {
		$nm = isset( $p['nm'][ $x[1] ] ) ? $p['nm'][ $x[1] ] : array( $x[1], '' );
		$recent[] = array( 'at' => $x[0], 't' => $nm[0], 'a' => $nm[1], 'ch' => isset( $x[2] ) ? $x[2] : '' );
	}
	return suorni_json( array( 'today' => $rows( array( $today ) ), 'week' => array_slice( $rows( $week ), 0, 40 ), 'never' => array_slice( $never, 0, 80 ), 'nnever' => count( $never ), 'recent' => $recent, 'since' => (int) $p['since'] ) );
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'suorni/v1', '/radio/plays', array( 'methods' => 'GET', 'callback' => 'suorni_plays_rest', 'permission_callback' => 'suorni_can' ) );
} );
