"""Project-local MCP stdio tool. Only the bundled, fixed Blender recipe is runnable."""
from pathlib import Path
from mcp.server.fastmcp import FastMCP
import subprocess, sys, asyncio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
root=Path(__file__).resolve().parent
server=FastMCP('Tide Forge')
@server.tool()
def forge_sluice()->str:
    """Export the Tide bronze lock, lamellar armor and travel hat plus both skinned fighters using Blender."""
    r=subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1','-P',str(root/'model.py'),'-P',str(root/'rig.py')],cwd=root,capture_output=True,text=True,timeout=100)
    if r.returncode:raise RuntimeError((r.stdout+r.stderr)[-1600:])
    return '\n'.join(l for l in r.stdout.splitlines() if 'TIDE' in l or 'Blender ' in l)
@server.tool()
def forge_pavilion()->str:
    """Build P.2 architectural assets."""
    r=subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1','-P',str(root/'pavilion.py')],cwd=root,capture_output=True,text=True,timeout=180)
    if r.returncode:raise RuntimeError((r.stdout+r.stderr)[-1600:])
    return '\n'.join(l for l in r.stdout.splitlines() if 'TIDE' in l or 'Blender ' in l)
async def build():
    async with stdio_client(StdioServerParameters(command=sys.executable,args=[str(Path(__file__).resolve()),'serve'])) as (read,write):
        async with ClientSession(read,write) as client:
            await client.initialize()
            print('MCP tools:',[t.name for t in (await client.list_tools()).tools])
            result=await client.call_tool('forge_pavilion' if 'pavilion' in sys.argv else 'forge_sluice',{})
            print(result.content[0].text)
            if result.isError:sys.exit(1)
if __name__=='__main__':
    if 'serve' in sys.argv:server.run()
    else:asyncio.run(build())
