"""Offline compiler for the expression-only i32 Rust subset used by game.rs."""
import re, ast
def u(n):
    return bytes([n]) if n<128 else bytes([128+n%128])+u(n>>7)
def blob(b): return u(len(b))+b
def vec(xs): return u(len(xs))+b''.join(xs)
def section(i,x): return bytes([i])+blob(vec(x))
def compile_rules(source):
    source=re.sub(r'//[^\n]*','',source)
    types=[]; exports=[]; bodies=[]; ids={}
    for chunk in source.split('#[no_mangle]')[1:]:
        name,params,body=re.fullmatch(r'\s*pub extern "C" fn (\w+)\((.*?)\) -> i32\s*\{(.*)\}\s*',chunk,re.S).groups()
        args=[re.fullmatch(r'\s*(\w+): i32',p).group(1) for p in params.split(',')]
        ids[name]=len(types)
        types.append(b'\x60'+u(len(args))+b'\x7f'*len(args)+b'\x01\x7f')
        exports.append(blob(name.encode())+b'\x00'+u(ids[name]))
        def emit(n):
            if isinstance(n,ast.Name):return b'\x20'+u(args.index(n.id))
            if isinstance(n,ast.Constant) and 0<=n.value<128:return b'\x41'+(u(n.value) if n.value<64 else bytes([128+n.value,0]))
            if isinstance(n,ast.Call):return b''.join(map(emit,n.args))+b'\x10'+u(ids[n.func.id])
            if isinstance(n,ast.BinOp):return emit(n.left)+emit(n.right)+bytes([{ast.Add:106,ast.Sub:107,ast.Mult:108,ast.Mod:111}[type(n.op)]])
            if isinstance(n,ast.Compare) and len(n.ops)==1:return emit(n.left)+emit(n.comparators[0])+bytes([{ast.Eq:70,ast.Lt:72}[type(n.ops[0])]])
            raise SyntaxError(ast.dump(n))
        tokens=iter(re.split(r'[{}]',body))
        def expr():
            s=next(tokens).strip()
            if s.startswith('if '):
                cond=emit(ast.parse(s[3:].strip(),mode='eval').body)
                yes=expr()
                if next(tokens).strip()!='else':raise SyntaxError(s)
                no=expr()
                if next(tokens).strip():raise SyntaxError(s)
                return cond+b'\x04\x7f'+yes+b'\x05'+no+b'\x0b'
            return emit(ast.parse(s,mode='eval').body)
        bodies.append(blob(b'\0'+expr()+b'\x0b'))
        assert not list(tokens)
    return b'\0asm\x01\0\0\0'+section(1,types)+section(3,[u(i) for i in range(len(types))])+section(7,exports)+section(10,bodies)


def javascript_rules(source):
    """Generate the legacy browser fallback from the Rust expression subset."""
    result=[]
    for chunk in source.split('#[no_mangle]')[1:]:
        # Strip line comments, including comments between exported functions.
        chunk=re.sub(r'//[^\n]*','',chunk)
        name,params,body=re.fullmatch(r'\s*pub extern "C" fn (\w+)\((.*?)\) -> i32\s*\{(.*)\}\s*',chunk,re.S).groups()
        args=[re.fullmatch(r'\s*(\w+): i32',p).group(1) for p in params.split(',')]
        tokens=iter(re.split(r'[{}]',body))
        def expr():
            s=next(tokens).strip()
            if s.startswith('if '):
                condition=re.sub(r'\b(\w+)\(',r'fallbackRules.\1(',s[3:]);yes=expr()
                assert next(tokens).strip()=='else'
                no=expr();assert not next(tokens).strip()
                return '('+condition+'?'+yes+':'+no+')'
            return re.sub(r'\b(\w+)\(',r'fallbackRules.\1(',s)
        result.append(name+':function('+','.join(args)+'){return '+expr()+'}')
        assert not list(tokens)
    return '{'+','.join(result)+'}'
