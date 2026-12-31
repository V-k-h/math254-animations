// node lib/test.js : quick numeric check of the helpers
const A=new Function(require('fs').readFileSync(__dirname+'/anim.js','utf8')+';return A')();
const c=t=>A.polar(1,t),ok=(n,a,b)=>{if(A.abs(A.sub(a,b))>1e-4){console.error('FAIL',n,a,b);process.exit(1)}};
ok('1/z',A.integrate(A.inv,c,0,2*Math.PI).at(-1),[0,2*Math.PI]);ok('exp log',A.exp(A.log([1,2])),[1,2]);
ok('sin2+cos2',A.add(A.mul(A.sin([.3,.7]),A.sin([.3,.7])),A.mul(A.cos([.3,.7]),A.cos([.3,.7]))),[1,0]);ok('div',A.div([1,2],[3,-1]),[.1,.7]);console.log('ok');
