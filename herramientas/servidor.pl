use strict; use warnings; use IO::Socket::INET;
my $raiz = shift or die "falta raiz\n";
my $puerto = shift || 8777;
my $s = IO::Socket::INET->new(LocalAddr=>'127.0.0.1', LocalPort=>$puerto,
  Listen=>16, ReuseAddr=>1) or die "no abrio: $!\n";
$| = 1; print "listo en http://127.0.0.1:$puerto\n";
my %tipo = (html=>'text/html', css=>'text/css', js=>'text/javascript',
  json=>'application/json', jpg=>'image/jpeg', jpeg=>'image/jpeg',
  png=>'image/png', webp=>'image/webp', gif=>'image/gif',
  svg=>'image/svg+xml', woff2=>'font/woff2', woff=>'font/woff');
while (my $c = $s->accept) {
  my $linea = <$c>;
  next unless defined $linea;
  while (defined(my $h = <$c>)) { last if $h =~ /^\r?$/; }
  my ($ruta) = $linea =~ m{^GET\s+(\S+)};
  $ruta = '/' unless defined $ruta;
  $ruta =~ s/\?.*//; $ruta =~ s/%([0-9A-Fa-f]{2})/chr(hex($1))/ge;
  $ruta = '/index.html' if $ruta eq '/';
  if ($ruta =~ /\.\./) { print $c "HTTP/1.0 400 Mal\r\n\r\n"; close $c; next; }
  my $f = $raiz . $ruta;
  if (-f $f and open my $fh, '<:raw', $f) {
    local $/; my $cuerpo = <$fh>; close $fh;
    my ($ext) = $f =~ /\.(\w+)$/; $ext = lc($ext || '');
    my $t = $tipo{$ext} || 'application/octet-stream';
    print $c "HTTP/1.0 200 OK\r\nContent-Type: $t\r\nContent-Length: "
           . length($cuerpo) . "\r\nConnection: close\r\n\r\n" . $cuerpo;
  } else {
    print $c "HTTP/1.0 404 No\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
  }
  close $c;
}
