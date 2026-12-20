pragma solidity ^0.8.0;
pragma abicoder v2;
import "./A.sol";
import * as B from "./B.sol";
import {C as D, E} from "./C.sol";
using {f, g as +} for uint global;
using Lib for *;
type Price is uint128;
error Unauthorized(address who);
event Transfer(address indexed from, address indexed to, uint256 value);
struct S { uint a; mapping(address => uint) m; }
enum Kind { A, B }
uint constant X = 1 ether + 2 gwei;
abstract contract Token layout at 0x10 is Ownable(msg.sender), IERC20 {
    uint256 public immutable supply;
    uint256 transient lock;
    mapping(address => mapping(uint => bool)) private seen;
    function(uint) external returns (bool) cb;
    address payable owner;
    modifier onlyOwner() { require(msg.sender == owner, "no"); _; }
    constructor() payable { supply = 1_000e18; }
    receive() external payable {}
    fallback() external {}
    function f(uint[] calldata xs, bytes memory b) public view virtual override(A, B) onlyOwner returns (uint r, bool) {
        unchecked { r = xs.length ** 2; }
        for (uint i = 0; i < xs.length; ++i) { if (xs[i] > 3) continue; else break; }
        (bool ok, bytes memory data) = payable(owner).call{value: 1 ether}("");
        (uint a, ) = (1, 2);
        uint[] memory arr = new uint[](5);
        bytes memory c = new bytes(3);
        S storage s = x[0];
        Token t = Token(address(this));
        try t.f(xs, b) returns (uint v, bool) { r = v; } catch Error(string memory reason) { revert(reason); } catch (bytes memory) { revert Unauthorized(msg.sender); }
        emit Transfer(msg.sender, address(0), type(uint256).max);
        r = ok ? 1 : 2;
        delete arr;
        x.y.z[3] = abi.encodeCall(f, (1));
        do { r--; } while (r > 0);
        assembly ("memory-safe") {
            let p := mload(0x40)
            switch calldataload(0) case 0 { leave } default { revert(0, 0) }
            for { let i := 0 } lt(i, 3) { i := add(i, 1) } { sstore(i, 1) }
            function g(a) -> b { b := a }
        }
        return (1, true);
    }
}
library L { function h(uint x) internal pure returns (uint) { return x; } }
interface I { function z() external; }
contract Old { function() { throw; } uint y = now + 1 days; function k() { var q = 1; suicide(msg.sender); } }
contract WithLayout layout at 2**255 - 42 {
    uint x;
    function f() public {
        string memory s = "example" "another string";
        bytes memory h = hex"aa" hex"bb";
        a{b: c};
    }
}
contract OldLabels { function() { assembly { loop: sub(gas, 1) } } }
